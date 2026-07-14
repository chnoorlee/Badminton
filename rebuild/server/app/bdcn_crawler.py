"""中羽在线（badmintoncn.com）赛事爬虫。

反爬：SHA256 工作量证明（PoW）盾，需点击「点击验证」触发浏览器求解。
方案：Playwright 真实点击过盾一次 → 取 waf_pow/waf_cv cookie → httpx 复用快抓。
cookie 有效期约 5 分钟，每次爬取先重新过盾。

层级：tournament_series.php（系列）→ tournament_series_view.php?id=N（历届）
      → tournament.php?tid=X（某届赛事：签表/比分）。
本模块抓「系列 + 历届赛事」目录；签表逐场解析可后续扩展。
"""
from __future__ import annotations

import re
from typing import Optional

import httpx

BASE = "https://www.badmintoncn.com"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")


def solve_pow() -> dict:
    """Playwright 点击「点击验证」过 PoW 盾，返回 cookie dict。"""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", headless=True,
                              args=["--disable-blink-features=AutomationControlled"])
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
