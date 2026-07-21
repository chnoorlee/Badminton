"""BWF 世界排名爬虫(Playwright + 系统 Edge)。

难点:
 1. bwfbadminton.com 有 Cloudflare —— 用 Playwright 驱动系统 Edge + 隐藏 automation
    特征(navigator.webdriver / AutomationControlled)过挑战。
 2. 5 个单项用 JS tab 切换(catId 82-86,URL 不变) —— 点 .ranking-event-tabs 的 tab 抓全 5 类。

依赖:pip install playwright(用系统 msedge,无需下载浏览器)。
"""
from __future__ import annotations

import re

RANK_URL = "https://bwfbadminton.com/rankings/"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")

# (类别, tab 序号 nth-child);对应 catId 82/83/84/85/86
CATEGORIES = [("MS", 1), ("WS", 2), ("MD", 3), ("WD", 4), ("XD", 5)]
CAT_LABEL = {"MS": "男单", "WS": "女单", "MD": "男双", "WD": "女双", "XD": "混双"}


def parse(html: str, category: str = "MS") -> list[dict]:
    """按数据行解析,各字段独立提取(对行内 div/span/flag/双打双人 鲁棒)。"""
    out: list[dict] = []
    for tr in re.findall(r"<tr[^>]*>(?:(?!</tr>).)*?col-points\"><strong>.*?</tr>", html, re.S):
        rank_m = re.search(r'rank-value">\s*(\d+)\s*<', tr)
        pts_m = re.search(r'col-points"><strong>(.*?)</strong>', tr, re.S)
        player_m = re.search(r'<td class="col-player">(.*?)</td>', tr, re.S)
        if not (rank_m and pts_m and player_m):
            continue
        name = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", player_m.group(1))).strip()
        country_m = re.findall(r"flags-svg/([a-z0-9-]+)\.svg", tr)
        country = " / ".join(dict.fromkeys(c.replace("-", " ").title() for c in country_m)) if country_m else ""
        pts = re.sub(r"[^\d]", "", pts_m.group(1))
        if name and pts:
            out.append({"bwf_rank": int(rank_m.group(1)), "name": name, "country": country,
                        "bwf_points": int(pts), "bwf_category": category})
    return out


def crawl_all() -> dict[str, list[dict]]:
    """一次会话点遍 5 个 tab,返回 {类别: [选手...]}。"""
    from playwright.sync_api import sync_playwright

    result: dict[str, list[dict]] = {}
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", headless=True,
                              args=["--disable-blink-features=AutomationControlled"])
        ctx = b.new_context(user_agent=UA)
        ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>undefined})")
        pg = ctx.new_page()
        pg.goto(RANK_URL, wait_until="domcontentloaded", timeout=60000)
        pg.wait_for_selector("td.col-points strong", timeout=30000)
        # 移除 cookie 同意弹窗(会遮挡 tab 点击)
        pg.evaluate("document.querySelector('#cookiescript_injected_wrapper')?.remove()")
        for cat, idx in CATEGORIES:
            if idx > 1:
                # JS 点击绕过任何遮挡层
                pg.eval_on_selector(f".ranking-event-tabs li:nth-child({idx}) a", "el => el.click()")
                pg.wait_for_timeout(2800)  # 等 Vue 换 tbody
            result[cat] = parse(pg.content(), cat)
        b.close()
    return result


def crawl(category: str = "MS") -> list[dict]:
    """单类别(兼容旧接口)。"""
    return crawl_all().get(category, [])
