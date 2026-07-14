"""选购（球拍）爬虫：给一批淘宝/天猫/京东商品链接 → 抓取 → 落 product 表。

工程要点：
 1. 淘宝/天猫反爬重、要登录 —— 用「有头 + 持久化上下文」(launch_persistent_context)，
    首跑你手动登录一次，之后 cookie 留在 user_data_dir，无需重复登录。
 2. 京东多数页有 JSON-LD / og meta，可较稳解析；淘宝主要靠 og meta + 规格参数表。
 3. 选择器需对真实页面精修 —— 提供 --dump：先存 HTML/截图，据此调 parse。

依赖：pip install playwright（用系统 msedge，无需下载浏览器）。
用法（在 rebuild/server 下，conda base）：
  # 先 dump 真实页面给作者调选择器
  python -m app.shopping_crawler --dump https://item.jd.com/xxx.html
  # 正式抓取并入库
  python -m app.shopping_crawler https://item.jd.com/xxx.html https://item.taobao.com/yyy
"""
from __future__ import annotations

import json
import os
import re
import sys
from typing import Optional

from .shopping_schemas import Product

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")

# Edge 持久化用户目录（保存淘宝登录态）
USER_DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "edge_profile")

# 商品规格参数（中文标签）→ Product 字段 的映射
_PARAM_MAP = {
    "平衡性": "balance", "平衡点": "balance",
    "拍杆硬度": "flex", "中杆硬度": "flex", "硬度": "flex",
    "拍框材质": "material", "中杆材质": "material", "材质": "material",
    "重量": "weight_class", "拍身重量": "weight_class", "拍重": "weight_class",
    "穿线磅数": "_tension", "推荐磅数": "_tension", "适用磅数": "_tension",
    "适用人群": "level", "适合人群": "level", "适用水平": "level",
    "品牌": "brand", "手柄尺寸": "grip_size", "握把尺寸": "grip_size",
}


def _domain_source(url: str) -> str:
    if "jd.com" in url:
        return "jd"
    if "tmall.com" in url:
        return "tmall"
    if "taobao.com" in url:
        return "taobao"
    return ""


def _infer_style(text: str) -> str:
    for kw, style in [("进攻", "进攻型"), ("防守", "防守型"), ("控制", "控制型"), ("全面", "全面型")]:
        if kw in text:
            return style
    return ""


def _norm_weight(v: str) -> str:
    m = re.search(r"([2-5]\s*U)", v.upper())
    return m.group(1).replace(" ", "") if m else v.strip()


def _parse_tension(v: str) -> tuple[Optional[int], Optional[int]]:
    nums = re.findall(r"\d+", v)
    if len(nums) >= 2:
        return int(nums[0]), int(nums[1])
    if len(nums) == 1:
        return int(nums[0]), int(nums[0])
    return None, None


def _extract(page, url: str) -> dict:
    """多策略提取。真实页面到手后在此精修各站选择器。"""
    source = _domain_source(url)
    data: dict = {"source": source, "source_url": url}

    # ① JSON-LD（京东常见）
    for raw in page.eval_on_selector_all(
        'script[type="application/ld+json"]', "els => els.map(e => e.textContent)"
    ) or []:
        try:
            ld = json.loads(raw)
        except Exception:
            continue
        if isinstance(ld, dict) and ld.get("name"):
            data.setdefault("name", ld["name"])
            img = ld.get("image")
            if img:
                data.setdefault("image_url", img[0] if isinstance(img, list) else img)
            offer = ld.get("offers") or {}
            if isinstance(offer, dict) and offer.get("price"):
                data.setdefault("price", float(re.sub(r"[^\d.]", "", str(offer["price"])) or 0))

    # ② og meta 兜底（标题/图）
    def meta(prop):
        return page.eval_on_selector(
            f'meta[property="{prop}"]', "e => e.content"
        ) if page.query_selector(f'meta[property="{prop}"]') else None

    data.setdefault("name", (meta("og:title") or page.title() or "").strip())
    if meta("og:image"):
        data.setdefault("image_url", meta("og:image"))

    # ③ 规格参数表：抓所有 (label, value) 对，映射到字段
    pairs = page.evaluate(
        """() => {
            const out = [];
            document.querySelectorAll('dl,tr,li').forEach(row => {
              const dt = row.querySelector('dt,th,.dt,.name');
              const dd = row.querySelector('dd,td,.dd,.value');
              if (dt && dd) out.push([dt.innerText.trim(), dd.innerText.trim()]);
            });
            return out;
        }"""
    ) or []
    tension_raw = ""
    param_text = ""
    for label, value in pairs:
        param_text += f"{label}{value} "
        key = next((_PARAM_MAP[k] for k in _PARAM_MAP if k in label), None)
        if not key or not value:
            continue
        if key == "_tension":
            tension_raw = value
        elif key == "weight_class":
            data.setdefault("weight_class", _norm_weight(value))
        elif key not in data:
            data[key] = value.strip()

    if tension_raw:
        lo, hi = _parse_tension(tension_raw)
        data["tension_low"], data["tension_high"] = lo, hi

    # 推断打法（标题+参数文本）
    style = _infer_style((data.get("name", "") + param_text))
    if style:
        data.setdefault("play_style", style)

    return data


def crawl_urls(urls: list[str], headless: bool = False, dump_dir: Optional[str] = None) -> list[dict]:
    """抓取一批商品链接，返回原始 dict 列表。headless=False 便于手动登录/过验证。"""
    from playwright.sync_api import sync_playwright

    os.makedirs(USER_DATA_DIR, exist_ok=True)
    results: list[dict] = []
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            USER_DATA_DIR, channel="msedge", headless=headless, user_agent=UA,
            args=["--disable-blink-features=AutomationControlled"],
        )
        ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>undefined})")
        pg = ctx.new_page()
        for url in urls:
            try:
                pg.goto(url, wait_until="domcontentloaded", timeout=60000)
                pg.wait_for_timeout(2500)  # 等价格/参数异步渲染
                if dump_dir:
                    os.makedirs(dump_dir, exist_ok=True)
                    tag = re.sub(r"\W+", "_", url)[-60:]
                    with open(os.path.join(dump_dir, f"{tag}.html"), "w", encoding="utf-8") as f:
                        f.write(pg.content())
                    pg.screenshot(path=os.path.join(dump_dir, f"{tag}.png"), full_page=True)
                    print(f"[dump] {url} -> {tag}.html/.png")
                else:
                    d = _extract(pg, url)
                    results.append(d)
                    print(f"[ok] {d.get('name','?')[:40]} ¥{d.get('price','?')} "
                          f"[{d.get('play_style','')}/{d.get('weight_class','')}]")
            except Exception as e:
                print(f"[fail] {url}: {e}")
        ctx.close()
    return results


def crawl_and_import(urls: list[str], headless: bool = False) -> int:
    """抓取 + 落库（按 source_url 去重 upsert）。返回入库条数。"""
    from . import shopping_repo
    raw = crawl_urls(urls, headless=headless)
    products = [Product(**{k: v for k, v in d.items() if v not in (None, "")}) for d in raw]
    return shopping_repo.bulk_upsert_by_url(products)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--dump" in sys.argv:
        crawl_urls(args, headless=False, dump_dir=os.path.join(os.path.dirname(__file__), "..", "data", "dump"))
    elif args:
        n = crawl_and_import(args, headless=False)
        print(f"入库 {n} 条")
    else:
        print(__doc__)
