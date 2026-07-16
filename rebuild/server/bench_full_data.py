#!/usr/bin/env python
"""全量数据基准:逐接口计时,单位 tick(1 tick = 0.0001s = 0.1ms)。

跑通检查 + 每步执行速度。自动枚举 /openapi.json 的无参 GET 接口 + 手工列全量参数化接口。
每步:1 次预热 + 取 3 次最小值(去抖动)。输出到 logs/perf_full.log 并打印汇总。

用法(rebuild/server 目录,后端需在 :8077 运行):
    python bench_full_data.py
"""
from __future__ import annotations

import datetime
import os
import time

import httpx

BASE = "http://127.0.0.1:8077"
TICK = 0.0001  # 1 tick = 0.1ms
REPEAT = 3
_HERE = os.path.dirname(os.path.abspath(__file__))
LOG_DIR = os.path.join(_HERE, "logs")
LOG_PATH = os.path.join(LOG_DIR, "perf_full.log")

client = httpx.Client(base_url=BASE, trust_env=False, timeout=120)

# 手工:全量参数化接口(覆盖大数据量路径)
SHOP_CATS = ["racket", "shoe", "string", "shuttle", "bag", "apparel", "accessory", "equipment"]
CURATED = [
    "/health",
    "/venue/meta", "/venue/summary", "/venue/floor", "/venue/coaches",
    "/venue/competitions", "/venue/matches", "/venue/venues/overview",
    "/venue/matches/completed", "/venue/courts/stats",
    "/venue/booking/config", "/venue/booking/courts?venue_id=1", "/venue/bookings",
    "/shop/catalog",
    "/coaching/taxonomy", "/coaching/videos",
    "/tournament/counts", "/tournament/series", "/tournament/events",
    "/tournament/event/1527", "/tournament/entries?tid=1527&type=6",
    "/tournament/event/84", "/tournament/matches?tid=84",
]
CURATED += [f"/shop/{c}" for c in SHOP_CATS]


def discover() -> list[str]:
    """从 openapi 补充无路径参数的 GET 接口(如 rank/*),避免漏测。"""
    try:
        spec = client.get("/openapi.json").json()
    except Exception:  # noqa: BLE001
        return []
    out = []
    for path, methods in spec.get("paths", {}).items():
        if "get" not in methods:
            continue
        if "{" in path:      # 需要路径参数,交给 CURATED 处理
            continue
        # get 是否有必填 query? 简化:无必填 query 才自动测
        params = methods["get"].get("parameters", [])
        if any(p.get("required") for p in params):
            continue
        out.append(path)
    return out


def measure(path: str) -> dict:
    """1 预热 + REPEAT 次取最小耗时。返回 {ok, code, secs, ticks, bytes, rows}。"""
    try:
        client.get(path)  # warmup
    except Exception as e:  # noqa: BLE001
        return {"ok": False, "code": 0, "err": f"{type(e).__name__}: {e}",
                "secs": 0.0, "ticks": 0, "bytes": 0, "rows": 0}
    best = None
    r = None
    for _ in range(REPEAT):
        t0 = time.perf_counter()
        r = client.get(path)
        dt = time.perf_counter() - t0
        best = dt if best is None else min(best, dt)
    size = len(r.content)
    rows = 0
    try:
        j = r.json()
        if isinstance(j, list):
            rows = len(j)
        elif isinstance(j, dict):
            rows = len(j)
    except Exception:  # noqa: BLE001
        pass
    return {"ok": r.status_code == 200, "code": r.status_code,
            "secs": best, "ticks": round(best / TICK, 1), "bytes": size, "rows": rows}


def main() -> None:
    os.makedirs(LOG_DIR, exist_ok=True)
    paths = list(dict.fromkeys(CURATED + discover()))  # 去重保序

    rows = []
    for p in paths:
        m = measure(p)
        rows.append((p, m))

    # 写 log + 打印
    with open(LOG_PATH, "w", encoding="utf-8") as f:
        stamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        header = f"# 生成时间: {stamp}\n"
        header += f"# 全量数据接口基准 | 1 tick = {TICK}s (0.1ms) | best of {REPEAT}\n"
        header += f"# {'STEP':<44} {'CODE':>4} {'TICKS':>10} {'ms':>9} {'ROWS':>6} {'BYTES':>9}\n"
        f.write(header)
        print(header, end="")
        ok = fail = 0
        total_ticks = 0.0
        for p, m in rows:
            status = "OK " if m["ok"] else "ERR"
            if m["ok"]:
                ok += 1
                total_ticks += m["ticks"]
            else:
                fail += 1
            ms = round(m["secs"] * 1000, 3)
            line = (f"{status} {p:<44} {m['code']:>4} {m['ticks']:>10} "
                    f"{ms:>9} {m['rows']:>6} {m['bytes']:>9}")
            if not m["ok"] and m.get("err"):
                line += f"  <{m['err']}>"
            f.write(line + "\n")
            print(line)
        summary = (f"\n# 合计 {len(rows)} 步 | OK {ok} · FAIL {fail} | "
                   f"总计 {round(total_ticks, 1)} ticks "
                   f"(≈{round(total_ticks * TICK * 1000, 1)} ms)\n")
        f.write(summary)
        print(summary, end="")
    print(f"[log] {LOG_PATH}")


if __name__ == "__main__":
    main()
