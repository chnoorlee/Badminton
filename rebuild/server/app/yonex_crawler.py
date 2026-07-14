"""YONEX 官网商城爬虫（纯 httpx，无登录、无反爬）→ 8 张细分品类表。

  列表 https://www.yonex.cn/home/index/mall_list/id/{cat}
  详情 https://www.yonex.cn/home/index/mall_detail/id/{pid}
图片：/public/uploads/…，下载到 项目 public/shop/，前端用 /shop/yonex_{pid}.jpg。

按 YONEX 分类映射到品类表；签名系列（林丹/李宗伟/安赛龙）按商品名判真实
品类（服/包/配件），并写 series 字段。各品类抽取专属字段，原始参数存 spec_json。
"""
from __future__ import annotations

import json
import os
import re
from typing import Optional

import httpx

BASE = "https://www.yonex.cn"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
IMG_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "public", "shop"))

# 抓取的分类（cat_id → 中文，用于列表遍历/日志）
CATEGORIES = {
    8: "羽毛球拍", 9: "羽毛球鞋", 10: "羽毛球包", 11: "羽毛球线", 12: "羽毛球",
    13: "羽毛球配件", 14: "羽毛球设备", 26: "羽毛球服",
    31: "林丹系列", 32: "李宗伟系列", 34: "安赛龙系列",
}
# 干净分类 → 品类表 key
CAT_TABLE = {
    8: "racket", 9: "shoe", 10: "bag", 11: "string", 12: "shuttle",
    13: "accessory", 14: "equipment", 26: "apparel",
}
# 签名系列 cat_id → series 名（表由商品名判定）
SIGN_SERIES = {31: "林丹", 32: "李宗伟", 34: "安赛龙"}

_SERIES_STYLE = [
    ("天斧", "进攻型"), ("ASTROX", "进攻型"), ("安赛龙", "进攻型"),
    ("弓箭", "全面型"), ("ARCSABER", "全面型"),
    ("疾光", "控制型"), ("NANOFLARE", "控制型"),
    ("天玉", "防守型"), ("NANORAY", "防守型"),
]


def _client() -> httpx.Client:
    return httpx.Client(trust_env=False, follow_redirects=True, timeout=25,
                        headers={"User-Agent": UA, "Referer": BASE})


def list_ids(cat_id: int, client: httpx.Client) -> list[int]:
    html = client.get(f"{BASE}/home/index/mall_list/id/{cat_id}").text
    seen, ids = set(), []
    for m in re.findall(r"mall_detail/id/(\d+)", html):
        i = int(m)
        if i not in seen:
            seen.add(i); ids.append(i)
    return ids


def _specs(html: str) -> dict:
    specs: dict = {}
    for seg in re.findall(r">([^<>]{1,90})<", html):
        seg = seg.replace("　", " ").strip()
        m = re.match(r"([一-龥A-Za-z][一-龥A-Za-z ]{0,10})[：:]\s*(\S.*)$", seg)
        if not m:
            continue
        k = re.sub(r"\s+", "", m.group(1))
        v = m.group(2).strip()
        if k and v and k not in specs and len(v) < 80:
            specs[k] = v
    return specs


def _images(html: str) -> list[str]:
    out: list[str] = []
    for s in re.findall(r'<img[^>]+src="([^"]+)"', html):
        if "/uploads/" in s:
            url = s if s.startswith("http") else BASE + ("/" + s.lstrip("/"))
            if url not in out:
                out.append(url)
    return out


def _first_price(html: str) -> float:
    m = re.search(r"[¥￥]\s*([\d,]+(?:\.\d+)?)", html)
    return float(m.group(1).replace(",", "")) if m else 0.0


def _detect_table(name: str) -> str:
    """签名系列商品按名判真实品类。"""
    if re.search(r"球拍", name):
        return "racket"
    if re.search(r"鞋", name):
        return "shoe"
    if re.search(r"包|背包|波士顿", name):
        return "bag"
    if re.search(r"护腕|头带|毛巾|手胶|发带|护具|袜|帽子|绑带", name):
        return "accessory"
    if re.search(r"服|T恤|POLO|短裤|运动裤|外套|卫衣|上衣|风衣|裤", name):
        return "apparel"
    return "accessory"


# ---------- 各品类专属字段抽取 ----------
def _ex_racket(specs: dict, name: str) -> dict:
    out: dict = {}
    for kw, style in _SERIES_STYLE:
        if kw in name:
            out["play_style"] = style; break
    reg = specs.get("规格", "") + " " + specs.get("型号", "")
    us = re.findall(r"([2-5]U)", reg.upper())
    if us:
        out["weight_class"] = "/".join(dict.fromkeys(us))
    tens = specs.get("建议磅数") or specs.get("推荐磅数") or ""
    ranges = re.findall(r"(\d{2})\s*-\s*(\d{2})", tens)
    if ranges:
        nums = [int(x) for pr in ranges for x in pr]
        out["tension_low"], out["tension_high"] = min(nums), max(nums)
    mat = specs.get("拍框材质") or specs.get("中杆材质") or specs.get("材质")
    if mat:
        out["material"] = mat[:80]
    feel = specs.get("击球手感") or specs.get("球拍硬度") or specs.get("硬度") or ""
    for kw in ("硬", "适中", "中", "软"):
        if kw in feel:
            out["flex"] = "适中" if kw == "中" else kw; break
    bal = specs.get("平衡性") or specs.get("平衡点") or ""
    for kw in ("头重", "平衡", "头轻"):
        if kw in bal:
            out["balance"] = kw; break
    return out


def _ex_shoe(specs: dict, name: str) -> dict:
    out: dict = {}
    if specs.get("重量"):
        out["weight_g"] = specs["重量"][:40]
    mat = specs.get("鞋面材质") or specs.get("材质")
    if mat:
        out["midsole"] = mat[:60] if "中底" in str(specs) else out.get("midsole", "")
    if "宽" in name or specs.get("楦型"):
        out["wide"] = specs.get("楦型", "宽楦")
    out["court_type"] = "室内木地板/胶地"
    return out


def _ex_string(specs: dict, name: str) -> dict:
    out: dict = {}
    g = specs.get("线径") or specs.get("规格")
    if g:
        mm = re.search(r"0?\.\d+\s*mm", g)
        out["gauge"] = mm.group(0) if mm else g[:20]
    if specs.get("材质"):
        out["material"] = specs["材质"][:60]
    fm = re.search(r"【([^】]+)】", name)
    if fm:
        out["feature"] = fm.group(1)
    t = specs.get("建议磅数") or specs.get("推荐磅数")
    if t:
        out["tension_max"] = t[:30]
    return out


def _ex_shuttle(specs: dict, name: str) -> dict:
    out: dict = {}
    if "天然羽毛" in name or "鹅毛" in str(specs):
        out["feather"] = "鹅毛" if "鹅" in str(specs) else "天然羽毛"
    elif "鸭毛" in str(specs):
        out["feather"] = "鸭毛"
    elif "尼龙" in name or "尼龙" in str(specs):
        out["feather"] = "尼龙"
    if specs.get("速度"):
        out["speed"] = specs["速度"][:20]
    if specs.get("等级"):
        out["grade"] = specs["等级"][:20]
    return out


def _ex_bag(specs: dict, name: str) -> dict:
    out: dict = {}
    for kw in ("波士顿包", "球拍包", "拍包", "背包", "双肩包", "斜挎包", "手提包"):
        if kw in name:
            out["bag_type"] = kw; break
    cap = re.search(r"(\d+)\s*支装", name + str(specs))
    if cap:
        out["capacity"] = f"{cap.group(1)}支装"
    if specs.get("尺寸") or specs.get("规格"):
        out["dimensions"] = (specs.get("尺寸") or specs.get("规格"))[:60]
    return out


def _ex_apparel(specs: dict, name: str) -> dict:
    out: dict = {}
    if "男女通款" in name or "通款" in name:
        out["gender"] = "男女通款"
    elif "男款" in name or "男式" in name:
        out["gender"] = "男款"
    elif "女款" in name or "女式" in name:
        out["gender"] = "女款"
    for kw in ("T恤", "POLO", "短裤", "运动裤", "外套", "卫衣", "风衣", "运动服", "上衣"):
        if kw in name:
            out["apparel_type"] = kw; break
    if specs.get("面料") or specs.get("材质"):
        out["fabric"] = (specs.get("面料") or specs.get("材质"))[:60]
    if specs.get("尺码") or specs.get("规格"):
        out["sizes"] = (specs.get("尺码") or specs.get("规格"))[:60]
    return out


def _ex_accessory(specs: dict, name: str) -> dict:
    out: dict = {}
    for kw in ("手胶", "护腕", "头带", "毛巾", "发带", "护踝", "护膝", "袜", "帽"):
        if kw in name:
            out["acc_type"] = kw; break
    if specs.get("材质"):
        out["material"] = specs["材质"][:60]
    return out


def _ex_equipment(specs: dict, name: str) -> dict:
    out: dict = {}
    for kw in ("穿线机", "挥重器", "测磅器", "拉线机"):
        if kw in name:
            out["equip_type"] = kw; break
    if specs.get("尺寸"):
        out["dimensions"] = specs["尺寸"][:60]
    return out


_EXTRACTORS = {
    "racket": _ex_racket, "shoe": _ex_shoe, "string": _ex_string, "shuttle": _ex_shuttle,
    "bag": _ex_bag, "apparel": _ex_apparel, "accessory": _ex_accessory, "equipment": _ex_equipment,
}


def download_image(url: str, pid: int, client: httpx.Client) -> str:
    os.makedirs(IMG_DIR, exist_ok=True)
    ext = os.path.splitext(url.split("?")[0])[1] or ".jpg"
    fname = f"yonex_{pid}{ext}"
    path = os.path.join(IMG_DIR, fname)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return f"/shop/{fname}"
    r = client.get(url)
    if r.status_code == 200 and r.content:
        with open(path, "wb") as f:
            f.write(r.content)
        return f"/shop/{fname}"
    return ""


def parse_detail(pid: int, cat_id: int, client: httpx.Client) -> Optional[dict]:
    url = f"{BASE}/home/index/mall_detail/id/{pid}"
    html = client.get(url).text
    title_m = re.search(r"<title>(.*?)</title>", html, re.S)
    if not title_m:
        return None
    name = re.sub(r"^Yonex-\s*", "", title_m.group(1).strip())
    specs = _specs(html)
    imgs = _images(html)
    local_img = download_image(imgs[0], pid, client) if imgs else ""
    specs["_images"] = imgs[:6]

    # 定表 + series
    series = SIGN_SERIES.get(cat_id, "")
    table = CAT_TABLE.get(cat_id) or _detect_table(name)

    d = {
        "_table": table, "series": series,
        "name": f"YONEX {name}", "brand": "YONEX",
        "price": _first_price(html),
        "source": "yonex", "source_url": url,
        "image_url": local_img,
        "spec_json": json.dumps(specs, ensure_ascii=False),
        "in_stock": 1,
    }
    d.update(_EXTRACTORS[table](specs, name))
    return d


def crawl_all(cats: Optional[list[int]] = None) -> list[dict]:
    cat_ids = cats or list(CATEGORIES)
    out: list[dict] = []
    with _client() as client:
        for cid in cat_ids:
            cname = CATEGORIES.get(cid, f"分类{cid}")
            try:
                ids = list_ids(cid, client)
            except Exception as e:
                print(f"[list fail] id/{cid}: {e}"); continue
            for pid in ids:
                try:
                    d = parse_detail(pid, cid, client)
                    if d:
                        out.append(d)
                        tag = f"{d['_table']}" + (f"/{d['series']}" if d["series"] else "")
                        print(f"[ok] {cname:<8} → {tag:<14} {d['name'][:26]} ¥{d['price']}")
                except Exception as e:
                    print(f"[detail fail] #{pid}: {e}")
    return out


def crawl_and_import(cats: Optional[list[int]] = None) -> int:
    from . import shopping_repo
    raw = crawl_all(cats)
    return shopping_repo.bulk_upsert(raw)


if __name__ == "__main__":
    n = crawl_and_import()
    print(f"入库 {n} 条")
