"""薰风 KUMPOO 官网爬虫 → 并入 8 张品类表。brand=KUMPOO。

列表页 httpx 可抓（商品链接 + CDN 图）；详情页商品名/参数是 JS 渲染，
需 Playwright 渲染后从可见文本提取（名 + 平衡/重量/磅数…）。
图片下载到 public/shop/kumpoo_{hash}.jpg。
"""
from __future__ import annotations

import json
import os
import re
from typing import Optional

import httpx

BASE = "https://www.kumpoo.cn"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
IMG_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "public", "shop"))

# productlist cid → 品类表 key
CAT_TABLE = {
    "kza4tpu5Hi": "racket", "njFHs3Q1uD": "shoe", "eQCnvgJfAS": "apparel",
    "kB2EhyBh45": "accessory", "ryzSlEBhfk": "string", "kSTy7MNpJE": "equipment",
}

_NAV = {"首页", "产品中心", "羽毛球拍", "羽毛球鞋", "羽毛球赛服", "配件", "休闲服装",
        "匹克球系列", "网球系列", "联名系列", "羽线", "场地器材", "品牌代言人", "核心技术",
        "新闻资讯", "关于薰风", "关于我们", "产品手册", "薰风球馆", "防伪查询", "中文",
        "国家或地区", "滑动查看更多", "查看更多", "More"}
_SPEC_LABELS = {"颜色", "平衡", "平衡点", "重量", "硬度", "中杆", "中管", "材质",
                "拍框材质", "长度", "建议磅数", "推荐磅数", "握把", "甜区", "型号"}


def _client() -> httpx.Client:
    return httpx.Client(trust_env=False, follow_redirects=True, timeout=25,
                        headers={"User-Agent": UA, "Referer": BASE})


def list_cards(cid: str, client: httpx.Client, max_pages: int = 8) -> list[tuple[str, str]]:
    """(商品URL, 列表图URL) 列表，翻页直到无新商品。"""
    out, seen = [], set()
    for page in range(1, max_pages + 1):
        url = f"{BASE}/Productlist/{cid}.html?cid={cid}&page={page}"
        html = client.get(url).text
        links = re.findall(r'href="(/product/[A-Za-z0-9]+\.html)"', html)
        links = list(dict.fromkeys(links))
        if not links or links[0] in seen:
            break
        for lk in links:
            if lk in seen:
                continue
            seen.add(lk)
            i = html.find(lk)
            blk = html[max(0, i - 500):i + 500]
            img = re.search(r'(?:src|data-src|data-original)="(https://xfstatic\.kumpoo\.cn/[^"]+\.(?:jpg|png|webp)[^"]*)"', blk)
            out.append((lk, img.group(1) if img else ""))
    return out


def download_image(url: str, key: str, client: httpx.Client) -> str:
    if not url:
        return ""
    os.makedirs(IMG_DIR, exist_ok=True)
    fname = f"kumpoo_{key}.jpg"
    path = os.path.join(IMG_DIR, fname)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return f"/shop/{fname}"
    try:
        r = client.get(url)
        if r.status_code == 200 and r.content:
            with open(path, "wb") as f:
                f.write(r.content)
            return f"/shop/{fname}"
    except Exception:
        pass
    return ""


def _parse_rendered(text: str) -> tuple[str, dict]:
    """渲染后正文 → (商品名, 参数 dict)。"""
    lines = [re.sub(r"\s+", " ", l).strip() for l in text.split("\n")]
    lines = [l for l in lines if l]
    # 商品名:nav 之后第一个非 nav 行
    name, start = "", 0
    for idx, l in enumerate(lines):
        if l == "国家或地区":
            start = idx + 1
            break
    for idx in range(start, len(lines)):
        if lines[idx] not in _NAV and len(lines[idx]) < 40:
            name = lines[idx]; start = idx + 1
            break
    # 参数:已知 label 行 → 下一行为值
    specs: dict = {}
    for idx in range(start, len(lines) - 1):
        lab = lines[idx]
        if lab in _SPEC_LABELS and lines[idx + 1] not in _SPEC_LABELS:
            specs.setdefault(lab, lines[idx + 1][:60])
    return name, specs


def _racket_fields(specs: dict) -> dict:
    out: dict = {}
    bal = specs.get("平衡") or specs.get("平衡点") or ""
    if bal:
        out["balance"] = bal[:30]
    w = specs.get("重量", "")
    us = re.findall(r"([2-5]U)", w.upper())
    if us:
        out["weight_class"] = "/".join(dict.fromkeys(us))
    tens = specs.get("建议磅数") or specs.get("推荐磅数") or ""
    rng = re.findall(r"(\d{2})\s*[-~]\s*(\d{2})", tens)
    if rng:
        nums = [int(x) for pr in rng for x in pr]
        out["tension_low"], out["tension_high"] = min(nums), max(nums)
    mat = specs.get("材质") or specs.get("拍框材质")
    if mat:
        out["material"] = mat[:60]
    feel = specs.get("硬度") or specs.get("中杆") or ""
    for kw in ("硬", "适中", "中", "软"):
        if kw in feel:
            out["flex"] = "适中" if kw == "中" else kw; break
    return out


def crawl_all(cats: Optional[dict] = None) -> list[dict]:
    from playwright.sync_api import sync_playwright
    cats = cats or CAT_TABLE
    out: list[dict] = []
    with _client() as client:
        cards: list[tuple[str, str, str]] = []  # (url, img, table)
        for cid, table in cats.items():
            try:
                for lk, img in list_cards(cid, client):
                    cards.append((lk, img, table))
            except Exception as e:
                print(f"[list fail] {cid}: {e}")
        print(f"共 {len(cards)} 个商品,开始渲染详情…")

        with sync_playwright() as p:
            b = p.chromium.launch(channel="msedge", headless=True)
            pg = b.new_context(user_agent=UA).new_page()
            for lk, img, table in cards:
                key = re.search(r"/product/([A-Za-z0-9]+)", lk).group(1)
                url = BASE + lk
                try:
                    pg.goto(url, wait_until="networkidle", timeout=45000)
                    pg.wait_for_timeout(800)
                    name, specs = _parse_rendered(pg.inner_text("body"))
                    if not name:
                        print(f"[skip 无名] {lk}"); continue
                    local = download_image(img, key, client)
                    d = {
                        "_table": table, "series": "", "brand": "KUMPOO",
                        "name": f"KUMPOO {name}", "price": 0.0,
                        "source": "kumpoo", "source_url": url, "image_url": local,
                        "spec_json": json.dumps(specs, ensure_ascii=False), "in_stock": 1,
                    }
                    if table == "racket":
                        d.update(_racket_fields(specs))
                    out.append(d)
                    print(f"[ok] {table:<10} {name[:22]} 参数{len(specs)} img={bool(local)}")
                except Exception as e:
                    print(f"[detail fail] {lk}: {repr(e)[:60]}")
            b.close()
    return out


def crawl_and_import(cats: Optional[dict] = None) -> int:
    from . import shopping_repo
    return shopping_repo.bulk_upsert(crawl_all(cats))


if __name__ == "__main__":
    print(f"入库 {crawl_and_import()} 条")
