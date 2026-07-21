"""李宁 LINING 官方商城爬虫（直连 JSON API，无需浏览器）→ 并入 8 张品类表。

商城是 SPA，商品走后端 API：
  POST https://api.store.lining.com/goodsg/v1/goods-jh-query/search/lining/list/page
  body 里 thirdCategory 换品类。价格单位为「分」，/100 得元。brand=李宁。
李宁是真实商城，含现价/原价/会员价。图片下载到 public/shop/lining_{spuId}.png。
"""
from __future__ import annotations

import os
import re
from typing import Optional

import httpx

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
API = "https://api.store.lining.com/goodsg/v1/goods-jh-query/search/lining/list/page"
IMG_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "public", "shop"))
SAAS = "8324992625302181585"

# 李宁 thirdCategory → 品类表 key
CAT_TABLE = {
    "羽毛球拍": "racket", "羽毛球鞋": "shoe", "羽毛球服": "apparel",
    "羽毛球包": "bag", "球包": "bag", "羽毛球袜": "accessory",
    "护具": "accessory", "配件": "accessory", "羽毛球线": "string",
}


def _client() -> httpx.Client:
    return httpx.Client(trust_env=False, timeout=25, headers={
        "User-Agent": UA, "Content-Type": "application/json;charset=UTF-8",
        "Origin": "https://store.lining.com", "Referer": "https://store.lining.com/"})


def _body(cat3: str, page: int) -> dict:
    return {"source": "4", "saasId": SAAS, "pageNum": page, "pageSize": 25,
            "field": "sales_num", "sortBy": 1, "query": "",
            "filter": {"tagsInfo": {"customTag": [
                {"tagName": "firstCategory", "tagValue": ["运动装备"]},
                {"tagName": "secondCategory", "tagValue": ["羽毛球装备"]},
                {"tagName": "thirdCategory", "tagValue": [cat3]}]}}}


def _price(item: dict) -> tuple[float, Optional[float]]:
    sp = item.get("spuPrice") or {}
    sale = sp.get("minSalePrice")
    market = sp.get("maxMarketPrice")
    price = round(int(sale) / 100, 2) if sale else 0.0
    orig = round(int(market) / 100, 2) if market else None
    return price, orig


def download_image(url: str, spu: str, client: httpx.Client) -> str:
    if not url:
        return ""
    os.makedirs(IMG_DIR, exist_ok=True)
    clean = url.split("?")[0]
    ext = os.path.splitext(clean)[1] or ".png"
    fname = f"lining_{spu}{ext}"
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


def _racket_fields(title: str) -> dict:
    out: dict = {}
    us = re.findall(r"([2-5]U)", title.upper())
    if us:
        out["weight_class"] = "/".join(dict.fromkeys(us))
    for kw, st in [("进攻", "进攻型"), ("控制", "控制型"), ("全面", "全面型"),
                   ("速度", "控制型"), ("防守", "防守型")]:
        if kw in title:
            out["play_style"] = st; break
    return out


def crawl_all(cats: Optional[dict] = None) -> list[dict]:
    cats = cats or CAT_TABLE
    out: list[dict] = []
    seen_cat: set = set()
    with _client() as client:
        for cat3, table in cats.items():
            if cat3 in seen_cat:
                continue
            page = 1
            while page <= 8:
                try:
                    resp = client.post(API, json=_body(cat3, page)).json()
                except Exception as e:
                    print(f"[api fail] {cat3} p{page}: {e}"); break
                data = (resp.get("data") or {})
                items = data.get("dataList") or []
                if not items:
                    break
                seen_cat.add(cat3)
                for it in items:
                    spu = str(it.get("spuId") or it.get("skuId") or "")
                    title = (it.get("title") or "").strip()
                    if not spu or not title:
                        continue
                    price, orig = _price(it)
                    img = download_image(it.get("primaryImage") or "", spu, client)
                    d = {
                        "_table": table, "series": "", "brand": "李宁",
                        "name": f"李宁 {title}", "price": price, "orig_price": orig,
                        "source": "lining", "source_url": f"https://store.lining.com/goods/{spu}.html",
                        "image_url": img, "spec_json": "{}", "in_stock": 1,
                    }
                    if table == "racket":
                        d.update(_racket_fields(title))
                    out.append(d)
                    print(f"[ok] {table:<10} {title[:26]} ¥{price} img={bool(img)}")
                total = data.get("totalCount") or 0
                if page * 25 >= total:
                    break
                page += 1
    return out


def crawl_and_import(cats: Optional[dict] = None) -> int:
    from . import shopping_repo
    return shopping_repo.bulk_upsert(crawl_all(cats))


if __name__ == "__main__":
    print(f"入库 {crawl_and_import()} 条")
