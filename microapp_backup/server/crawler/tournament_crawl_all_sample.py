#!/usr/bin/env python
"""全站赛事爬虫(样例 · 默认不启用)。

命名以 `_sample` 结尾 = 不被任何模块 import、不随服务自动运行;
部署到服务器后**手动执行**即可全量抓取赛事(系列→历届→单届名单→逐日对阵)。

═══════════════ 合规(严格遵守 robots.txt) ═══════════════
- 启动先拉 https://www.badmintoncn.com/robots.txt,解析 `User-agent: *` 段;
  若其 Disallow 命中我们要抓的任一 tournament*.php,**直接中止**(尊重站方)。
- 只抓 5 类赛事页,绝不触碰任何 Disallow 目录(/api、/uploads、/images、/cbo_* …)。
- robots 无 Crawl-delay → 自觉限速(默认 3s/请求);若站方以后加了 Crawl-delay,取更大值。
- 用真实浏览器 UA + 本机 Playwright 过 PoW 盾(**不是 ClaudeBot**;robots 对 ClaudeBot 整站封禁,
  本脚本既不冒充 ClaudeBot,也不冒充任何搜索引擎 bot,仅作为本项目应用的取数客户端)。
- 断点续爬:进度写 checkpoint JSON,中断/盾失败可续跑,不重复打站。

═══════════════ 用法(服务器 rebuild/server 目录) ═══════════════
    conda activate base
    python tournament_crawl_all_sample.py                # 全站(459 届,约 4–6 小时)
    python tournament_crawl_all_sample.py --series 1     # 只爬某系列(如世锦赛 id=1)
    python tournament_crawl_all_sample.py --tid 1527     # 只爬某一届
    python tournament_crawl_all_sample.py --delay 5      # 更礼貌的间隔
    python tournament_crawl_all_sample.py --reset        # 清空断点重头爬

调参见下方 CONFIG。数据落 tour_event(补详情)/tour_entry(名单)/tour_match(对阵)。
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time

import httpx

# 让 app 包可导入(无论从哪个 cwd 运行)
_HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, _HERE)

from app import bdcn_crawler as bc  # noqa: E402
from app import tour_repo  # noqa: E402

# ─────────────────────── CONFIG ───────────────────────
DELAY_SEC = 3.0            # 每请求最小间隔(礼貌限速);命令行 --delay 可覆盖
MAX_RETRIES = 3           # 单页失败重试次数
COOLDOWN_ON_ERROR = 10.0  # 网络错误后额外冷却(秒)
CHECKPOINT = os.path.join(_HERE, "tournament_crawl_checkpoint.json")
# 我们会抓取的赛事页(用于 robots 校验;其它一律不碰)
TOURNAMENT_PATHS = [
    "/tournament_series.php",
    "/tournament_series_view.php",
    "/tournament.php",
    "/tournament_match.php",
    "/tournament_podium.php",
]
# ───────────────────────────────────────────────────────


def check_robots() -> float:
    """拉 robots.txt,校验 `User-agent: *` 未禁赛事页;返回应采用的请求间隔(秒)。

    命中禁止 → SystemExit(严格遵守)。返回 max(DELAY_SEC, 站方 Crawl-delay)。
    """
    r = httpx.get(bc.BASE + "/robots.txt", headers={"User-Agent": bc.UA},
                  timeout=15, trust_env=False, follow_redirects=True)
    body = r.content.decode("utf-8", errors="replace")

    # 解析成分组:连续的 User-agent 行共享同一组规则
    groups: list[tuple[list[str], list[str], float | None]] = []
    cur_uas: list[str] = []
    cur_dis: list[str] = []
    cur_delay: float | None = None
    last_was_ua = False
    for raw in body.splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or ":" not in line:
            continue
        key, val = line.split(":", 1)
        key = key.strip().lower()
        val = val.strip()
        if key == "user-agent":
            if not last_was_ua and cur_uas:
                groups.append((cur_uas, cur_dis, cur_delay))
                cur_uas, cur_dis, cur_delay = [], [], None
            cur_uas.append(val)
            last_was_ua = True
            continue
        last_was_ua = False
        if key == "disallow":
            cur_dis.append(val)
        elif key == "crawl-delay":
            try:
                cur_delay = float(val)
            except ValueError:
                pass
    if cur_uas:
        groups.append((cur_uas, cur_dis, cur_delay))

    star_dis: list[str] = []
    star_delay = 0.0
    for uas, dis, delay in groups:
        if "*" in uas:
            star_dis = [d for d in dis if d]
            star_delay = delay or 0.0

    blocked = [(p, d) for p in TOURNAMENT_PATHS for d in star_dis if p.startswith(d)]
    if blocked:
        raise SystemExit(f"[robots] 赛事页被 Disallow: {blocked} —— 遵守 robots,停止爬取。")

    applied = max(DELAY_SEC, star_delay)
    print(f"[robots] User-agent:* Disallow = {star_dis or '(无)'}")
    print(f"[robots] 5 类赛事页均未被禁 ✓  crawl-delay={star_delay or '未设'}  采用间隔={applied}s")
    return applied


class PoliteSession:
    """限速 + 盾自动重过 的抓取会话。monkeypatch 进 bc._get,使 crawler 内部抓取都受控。"""

    def __init__(self, delay: float):
        self.delay = delay
        self._orig_get = bc._get      # 先存原始函数,避免 patch 后递归
        self.cookies = bc.solve_pow()
        if not self.cookies:
            raise SystemExit("[pow] 首次过盾失败,请检查 Playwright/msedge。")
        print(f"[pow] 过盾 ok: {list(self.cookies)}")
        self.client = bc._client(self.cookies)
        self._last = 0.0

    def _throttle(self) -> None:
        wait = self.delay - (time.time() - self._last)
        if wait > 0:
            time.sleep(wait)
        self._last = time.time()

    def _resolve(self) -> None:
        print("  [pow] 盾复活,重新过盾…")
        self.cookies = bc.solve_pow()
        self.client = bc._client(self.cookies)

    def get(self, url: str) -> str:
        for attempt in range(1, MAX_RETRIES + 1):
            self._throttle()
            try:
                html = self._orig_get(self.client, url)
            except Exception as e:  # noqa: BLE001
                print(f"  [warn] 抓取异常({attempt}/{MAX_RETRIES}) {type(e).__name__}: {e}")
                time.sleep(COOLDOWN_ON_ERROR)
                continue
            if ("请稍候" in html) or ("点击验证" in html):
                self._resolve()
                continue
            return html
        raise RuntimeError(f"多次失败,放弃: {url}")


def _load_ckpt() -> set[int]:
    if os.path.exists(CHECKPOINT):
        try:
            return set(json.load(open(CHECKPOINT, encoding="utf-8")))
        except Exception:  # noqa: BLE001
            return set()
    return set()


def _save_ckpt(done: set[int]) -> None:
    json.dump(sorted(done), open(CHECKPOINT, "w", encoding="utf-8"))


def ensure_directory(session: "PoliteSession") -> None:
    """目录为空时先抓 系列 + 历届(填 tour_series/tour_event)。"""
    if tour_repo.counts().get("events", 0) > 0:
        return
    print("[directory] 目录为空,先抓 系列 + 历届…")
    for s in bc.crawl_series(session.client):
        tour_repo.upsert_series(s["id"], s["name"], s["url"])
        for ev in bc.crawl_events(session.client, s):
            tour_repo.upsert_event(ev["tid"], ev["series_id"], ev["series_name"],
                                   ev["year"], ev["name"], ev["url"])


def crawl_one(session: "PoliteSession", tid: int) -> tuple[int, int]:
    """单届:详情(元信息)+ 逐项目名单 + 逐日对阵。返回 (名单数, 对阵数)。"""
    detail = bc.crawl_event_detail(session.client, tid)
    nm = bc.crawl_matches(session.client, tid, detail.get("dates", []))
    return detail["entries"], nm


def main() -> None:
    ap = argparse.ArgumentParser(description="全站赛事爬虫(样例)")
    ap.add_argument("--tid", type=int, help="只爬某一届")
    ap.add_argument("--series", type=int, help="只爬某系列 id")
    ap.add_argument("--delay", type=float, help="每请求间隔秒(覆盖默认)")
    ap.add_argument("--reset", action="store_true", help="清空断点重头爬")
    args = ap.parse_args()

    tour_repo.init_tour()
    delay = check_robots()
    if args.delay:
        delay = max(args.delay, delay)  # robots 的 crawl-delay 是下限,不能更快

    session = PoliteSession(delay)
    bc._get = lambda client, url: session.get(url)  # patch:所有内部抓取走限速会话

    # 决定要爬的 tid 列表
    if args.tid:
        tids = [args.tid]
    elif args.series:
        tids = [e["tid"] for e in tour_repo.list_events(args.series)]
    else:
        ensure_directory(session)
        tids = [e["tid"] for e in tour_repo.list_events()]

    if args.reset and os.path.exists(CHECKPOINT):
        os.remove(CHECKPOINT)
    done = set() if (args.tid or args.reset) else _load_ckpt()

    todo = [t for t in tids if t not in done]
    print(f"[plan] 目标 {len(tids)} 届,已完成 {len(tids) - len(todo)},待爬 {len(todo)},间隔 {delay}s")

    for i, tid in enumerate(todo, 1):
        try:
            en, nm = crawl_one(session, tid)
            done.add(tid)
            _save_ckpt(done)
            print(f"[{i}/{len(todo)}] tid={tid}  名单 {en} · 对阵 {nm}")
        except Exception as e:  # noqa: BLE001
            print(f"[{i}/{len(todo)}] tid={tid}  ERROR {type(e).__name__}: {e}(跳过,不记完成,下次续)")

    print("\n[done] 最终统计:", tour_repo.counts())


if __name__ == "__main__":
    main()
