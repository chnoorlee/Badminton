"""VICTOR 胜利官网爬虫（纯 httpx，无反爬）→ 并入 8 张品类表。

站点：http://www.victorsport.com.cn/product/{IDAC}/{cat}   分类列表
      http://www.victorsport.com.cn/product/{数字}/{slug}   商品详情
胜利官网是产品资讯站（无售价），抓 名称/图片/规格文本；brand=VICTOR。
图片下载到 public/shop/victor_{id}.jpg。
"""
from __future__ import annotations

import json
import os
import re
from typing import Optional

import httpx

BASE = "http://www.victorsport.com.cn"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
IMG_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "public", "shop"))

# 分类列表页 slug → 品类表 key
CAT_TABLE = {
    "IDAC0001/rackets": "racket", "IDAC0002/footwear": "shoe",
    "IDAC0003/bags": "bag", "IDAC0004/apparel": "apparel",
    "IDAC0006/shuttlecocks": "shuttle", "IDAC0016/protectors": "accessory",
    "IDAC0018/accessories": "accessory", "IDAC0007/courts & equipment": "equipment",
}

_STYLE = [("TK", "进攻型"), ("突击", "进攻型"), ("HMR", "进攻型"),
          ("JS", "控制型"), ("亮剑", "控制型"), ("ARS", "控制型"), ("奥势", "控制型"),
          ("DX", "全面型"), ("HX", "全面型"), ("神速", "全面型")]


def _client() -> httpx.Client:
    return httpx.Client(trust_env=False, follow_redirects=True, timeout=25,
                        headers={"User-Agent": UA, "Referer": BASE})


def list_products(cat_slug: str, client: httpx.Client) -> list[str]:
    """分类页 → 商品 URL 列表（/product/<数字>/<slug>）。"""
    html = client.get(f"{BASE}/product/{cat_slug}").text
    seen, out = set(), []
    for m in re.findall(r'href="(/product/\d+/[^"]+)"', html):
        if m not in seen:
            seen.add(m); out.append(m)
    return out


def _pid(url: str) -> str:
    m = re.search(r"/product/(\d+)/", url)
    return m.group(1) if m else url.rsplit("/", 1)[-1]


def _spec_text(html: str) -> str:
    """抓「产品规格 / 核心技术」区块文本，存 spec_json。"""
    i = html.find("产品规格")
    if i < 0:
        i = 0
    block = html[i:i + 3000]
    txt = re.sub(r"<(br|/tr|/li|/p|/div|/td)[^>]*>", "\n", block)
    txt = re.sub(r"<[^>]+>", " ", txt)
    lines = [re.sub(r"\s+", " ", ln).strip() for ln in txt.split("\n")]
    return " / ".join([ln for ln in lines if ln and len(ln) < 100][:12])


def _main_image(html: str, pid: str) -> str:
    imgs = [s for s in re.findall(r'<img[^>]+src="([^"]+)"', html) if "/files/" in s and "product" in s]
    more = [s for s in imgs if f"/more/{pid}" in s] or [s for s in imgs if f"_{pid}_" in s or f"list_{pid}" in s]
    pick = (more or imgs)
    if not pick:
        return ""
    u = pick[0]
    return u if u.startswith("http") else BASE + u


def download_image(url: str, pid: str, client: httpx.Client) -> str:
    os.makedirs(IMG_DIR, exist_ok=True)
    ext = os.path.splitext(url.split("?")[0])[1] or ".jpg"
    fname = f"victor_{pid}{ext}"
    path = os.path.join(IMG_DIR, fname)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return f"/shop/{fname}"
    r = client.get(url)
    if r.status_code == 200 and r.content:
        with open(path, "wb") as f:
            f.write(r.content)
        return f"/shop/{fname}"
    return ""


def parse_detail(url: str, table: str, client: httpx.Client) -> Optional[dict]:
    full = url if url.startswith("http") else BASE + url
    html = client.get(full).text
    tm = re.search(r"<title>(.*?)</title>", html, re.S)
    if not tm:
        return None
    name = tm.group(1).split("|")[0].strip()
    if not name:
        return None
    pid = _pid(url)
    img = _main_image(html, pid)
    local = download_image(img, pid, client) if img else ""
    d = {
        "_table": table, "series": "", "brand": "VICTOR",
        "name": f"VICTOR {name}", "price": 0.0,
        "source": "victor", "source_url": full, "image_url": local,
        "spec_json": json.dumps({"规格": _spec_text(html)}, ensure_ascii=False),
        "in_stock": 1,
    }
    if table == "racket":
        for kw, st in _STYLE:
            if kw in name.upper():
                d["play_style"] = st; break
    return d


def crawl_all() -> list[dict]:
    out: list[dict] = []
    with _client() as client:
        for slug, table in CAT_TABLE.items():
            try:
                urls = list_products(slug, client)
            except Exception as e:
                print(f"[list fail] {slug}: {e}"); continue
            for u in urls:
                try:
                    d = parse_detail(u, table, client)
                    if d:
                        out.append(d)
                        print(f"[ok] {table:<10} {d['name'][:32]} img={bool(d['image_url'])}")
                except Exception as e:
                    print(f"[detail fail] {u}: {e}")
    return out


def crawl_and_import() -> int:
    from . import shopping_repo
    return shopping_repo.bulk_upsert(crawl_all())


if __name__ == "__main__":
    print(f"入库 {crawl_and_import()} 条")
