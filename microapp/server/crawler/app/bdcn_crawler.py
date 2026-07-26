"""中羽在线（badmintoncn.com）赛事爬虫。

反爬：SHA256 工作量证明（PoW）盾，需点击「点击验证」触发浏览器求解。
方案：Playwright 真实点击过盾一次 → 取 waf_pow/waf_cv cookie → httpx 复用快抓。
cookie 有效期约 5 分钟，每次爬取先重新过盾。

层级：tournament_series.php（系列）→ tournament_series_view.php?id=N（历届）
      → tournament.php?tid=X（某届赛事：签表/比分）。
本模块抓「系列 + 历届赛事」目录；签表逐场解析可后续扩展。
"""
from __future__ import annotations

import os
import re
from typing import Optional

import httpx

BASE = "https://www.badmintoncn.com"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")

# 浏览器 channel：Windows 默认系统 Edge；Linux 服务器无 Edge，设
# BDCN_BROWSER_CHANNEL=chromium 并先 `python -m playwright install chromium`。
_CHANNEL = os.getenv("BDCN_BROWSER_CHANNEL", "chromium")
# 系统 Chromium 路径（跳过 Playwright 自带浏览器安装）
_CHROMIUM_PATH = os.getenv("BDCN_CHROMIUM_PATH", "/usr/local/bin/chromium-browser")


def solve_pow() -> dict:
    """Playwright 点击「点击验证」过 PoW 盾，返回 cookie dict。"""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        _launch = dict(headless=True, args=["--disable-blink-features=AutomationControlled", "--no-sandbox"])
        # 使用系统自带的 Chromium
        if _CHROMIUM_PATH:
            _launch["executable_path"] = _CHROMIUM_PATH
        elif _CHANNEL and _CHANNEL != "chromium":
            _launch["channel"] = _CHANNEL
        b = p.chromium.launch(**_launch)
        ctx = b.new_context(user_agent=UA)
        ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>undefined})")
        pg = ctx.new_page()
        pg.goto(f"{BASE}/tournament_series.php", wait_until="domcontentloaded", timeout=60000)
        pg.wait_for_timeout(1200)
        if "点击验证" in pg.content():
            pg.get_by_text("点击验证", exact=False).first.click(timeout=8000)
            try:
                pg.wait_for_load_state("networkidle", timeout=30000)
            except Exception:
                pass
            for _ in range(15):
                pg.wait_for_timeout(1000)
                try:
                    if "点击验证" not in pg.content() and "请稍候" not in pg.content():
                        break
                except Exception:
                    pass
        cookies = {c["name"]: c["value"] for c in ctx.cookies()}
        b.close()
    return cookies


def _client(cookies: dict) -> httpx.Client:
    return httpx.Client(trust_env=False, follow_redirects=True, timeout=25,
                        headers={"User-Agent": UA, "Referer": BASE + "/"}, cookies=cookies)


def _get(client: httpx.Client, url: str) -> str:
    r = client.get(url)
    if "charset=gb" in r.text.lower()[:2000]:
        return r.content.decode("gbk", errors="replace")
    return r.text


def crawl_series(client: httpx.Client) -> list[dict]:
    """所有赛事系列（翻页直到无新）。"""
    out, seen = [], set()
    page = 1
    while page <= 6:
        html = _get(client, f"{BASE}/tournament_series.php?type=0&key=&page={page}")
        found = re.findall(r'tournament_series_view\.php\?id=(\d+)"[^>]*>(.*?)</a>', html, re.S)
        new = 0
        for sid, txt in found:
            sid = int(sid)
            name = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", txt)).strip()
            if sid not in seen and name:
                seen.add(sid); new += 1
                out.append({"id": sid, "name": name,
                            "url": f"{BASE}/tournament_series_view.php?id={sid}"})
        if not new:
            break
        page += 1
    return out


def crawl_events(client: httpx.Client, series: dict) -> list[dict]:
    """某系列下的历届具体赛事。"""
    html = _get(client, series["url"])
    out = []
    for tid, txt in re.findall(r'tournament\.php\?tid=(\d+)"[^>]*>(.*?)</a>', html, re.S):
        name = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", txt)).strip()
        if not name:
            continue
        ym = re.search(r"(19|20)\d{2}", name)
        year = int(ym.group(0)) if ym else None
        out.append({"tid": int(tid), "series_id": series["id"], "series_name": series["name"],
                    "year": year, "name": name, "url": f"{BASE}/tournament.php?tid={tid}"})
    return out


# ============ 单届详情:元信息 / 名单(种子) / 对阵 ============
PROJECTS = {6: "男子单打", 7: "女子单打", 8: "男子双打", 9: "女子双打", 10: "混合双打"}
PROJ_SHORT = ["男单", "女单", "男双", "女双", "混双"]
ROUNDS = ["1/64赛", "1/32赛", "1/16赛", "1/8赛", "1/4赛", "半决赛", "决赛", "小组赛", "资格赛", "季军赛"]

_SCORE_RE = re.compile(
    r"^(?:\((\d+)\)\s*)?(.+?)\s+(\d+)\s*-\s*(\d+)\s+([\d,\s\-]+?)\s+(\d+)m\s+(?:\((\d+)\)\s*)?(.+)$")


def _clean(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()


def _rows(html: str):
    for tr in re.findall(r"<tr\b.*?</tr>", html, re.S | re.I):
        cells = [_clean(td) for td in re.findall(r"<t[dh]\b.*?</t[dh]>", tr, re.S | re.I)]
        cells = [c for c in cells if c]
        if cells:
            yield cells


def parse_event_meta(html: str) -> dict:
    """从单届页/对阵页顶部提取:级别 / 地点 / 起止日期 / 有赛程的日期列表。"""
    meta: dict = {}
    m = re.search(r"赛事级别：([^（(]+)[（(]赛事地点：([^）)]+)[）)]", html)
    if m:
        meta["level"] = m.group(1).strip()
        meta["location"] = m.group(2).strip()
    m2 = re.search(r"比赛时间：(\d{4})年\s*(\d{1,2})月(\d{1,2})日\s*[-–—]\s*(\d{1,2})月(\d{1,2})日", html)
    if m2:
        y = m2.group(1)
        meta["date_start"] = f"{y}-{int(m2.group(2)):02d}-{int(m2.group(3)):02d}"
        meta["date_end"] = f"{y}-{int(m2.group(4)):02d}-{int(m2.group(5)):02d}"
    meta["dates"] = sorted(set(re.findall(
        r"tournament_match\.php\?tid=\d+&(?:amp;)?date=([\d-]+)", html)))
    return meta


def parse_seeds(html: str) -> list[dict]:
    """名单/种子:抓形如「石宇奇 M1」的格。返回 [{player, seed}]。"""
    out, seen = [], set()
    for cells in _rows(html):
        for c in cells:
            m = re.match(r"^([一-龥A-Za-z·\.\- ]+?)\s+([A-Za-z]?\d{1,3})$", c)
            if m:
                player = m.group(1).strip()
                seed = m.group(2).strip()
                if player and re.search(r"[一-龥]", player) and player not in seen:
                    seen.add(player)
                    out.append({"player": player, "seed": seed})
    return out


def parse_matches(html: str) -> list[dict]:
    """对阵表:按「N号场地」分组,逐场解析 (种子)选手A 局比分 分数 时长 (种子)选手B。"""
    out: list[dict] = []
    court = ""
    for cells in _rows(html):
        if len(cells) == 1 and re.match(r"^\d+号场地", cells[0]):
            court = cells[0]
            continue
        # 找含比分的格(matchup)
        matchup = next((c for c in cells if _SCORE_RE.match(c)), None)
        if not matchup:
            continue
        label = cells[0] if cells[0] != matchup else ""
        # 项目只取标签里显式出现的(不继承——同场地跨项目混排,继承会错判)
        proj = next((p for p in PROJ_SHORT if p in label), "")
        rnd = next((r for r in ROUNDS if r in label), "")
        tm = re.search(r"(\d{1,2}:\d{2})", label)
        sm = _SCORE_RE.match(matchup)
        out.append({
            "court": court, "project": proj, "round": rnd,
            "match_time": tm.group(1) if tm else "",
            "seed_a": sm.group(1) or "", "player_a": sm.group(2).strip(),
            "games_a": int(sm.group(3)), "games_b": int(sm.group(4)),
            "sets": sm.group(5).strip(), "duration": sm.group(6) + "m",
            "seed_b": sm.group(7) or "", "player_b": sm.group(8).strip(),
            "raw": _clean(matchup),
        })
    return out


def crawl_event_detail(client: httpx.Client, tid: int) -> dict:
    """单届:元信息 + 逐项目名单。返回 {meta, entries_by_type}。"""
    from . import tour_repo
    html = _get(client, f"{BASE}/tournament.php?tid={tid}")
    meta = parse_event_meta(html)
    tour_repo.enrich_event(tid, level=meta.get("level"), location=meta.get("location"),
                           date_start=meta.get("date_start"), date_end=meta.get("date_end"))
    total = 0
    for typ, proj in PROJECTS.items():
        ph = _get(client, f"{BASE}/tournament.php?tid={tid}&type={typ}")
        seeds = parse_seeds(ph)
        if seeds:
            tour_repo.replace_entries(tid, typ, proj, seeds)
            total += len(seeds)
    return {"meta": meta, "entries": total, "dates": meta.get("dates", [])}


def crawl_matches(client: httpx.Client, tid: int, dates: list[str]) -> int:
    """逐日抓对阵表并落库。返回对阵总数。"""
    from . import tour_repo
    total = 0
    for d in dates:
        html = _get(client, f"{BASE}/tournament_match.php?tid={tid}&date={d}")
        ms = parse_matches(html)
        tour_repo.replace_matches(tid, d, ms)
        total += len(ms)
    return total


def crawl_event_full(tid: int) -> dict:
    """过盾 → 单届(元信息+名单)+ 全部日期对阵 → 落库。"""
    from . import tour_repo
    tour_repo.init_tour()
    cookies = solve_pow()
    if not cookies:
        raise RuntimeError("PoW 过盾失败")
    with _client(cookies) as client:
        detail = crawl_event_detail(client, tid)
        nm = crawl_matches(client, tid, detail.get("dates", []))
    return {"tid": tid, "entries": detail["entries"], "matches": nm,
            "dates": detail.get("dates", []), "meta": detail["meta"]}


def crawl_all() -> dict:
    """过盾 → 抓系列 + 历届赛事 → 落库。返回统计。"""
    from . import tour_repo
    tour_repo.init_tour()
    cookies = solve_pow()
    if not cookies:
        raise RuntimeError("PoW 过盾失败,未取到 cookie")
    ns = ne = 0
    with _client(cookies) as client:
        series = crawl_series(client)
        for s in series:
            tour_repo.upsert_series(s["id"], s["name"], s["url"])
            ns += 1
            for ev in crawl_events(client, s):
                tour_repo.upsert_event(ev["tid"], ev["series_id"], ev["series_name"],
                                       ev["year"], ev["name"], ev["url"])
                ne += 1
            print(f"[series] {s['name'][:20]:<20} 历届 {len([1])}")
    print(f"系列 {ns} · 赛事 {ne}")
    return {"series": ns, "events": ne}


if __name__ == "__main__":
    crawl_all()
