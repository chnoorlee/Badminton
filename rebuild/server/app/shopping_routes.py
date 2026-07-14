"""选购 API：按细分品类（racket/shoe/string/…）读写。

  GET  /shop/catalog              各品类 + 商品数（品类导航）
  GET  /shop/{key}                某品类商品列表（可 series/brand/price_max 筛选）
  GET  /shop/{key}/{id}           商品详情
  POST /shop/{key}/import         批量导入该品类
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Body, HTTPException

from . import shopping_repo
from . import shopping_schemas as S

router = APIRouter(prefix="/shop", tags=["shopping"])


@router.get("/catalog")
def catalog():
    return shopping_repo.catalog()


@router.get("/{key}")
def list_items(key: str, series: Optional[str] = None, brand: Optional[str] = None,
               price_max: Optional[float] = None):
    if key not in S.SPECIFIC:
        raise HTTPException(404, f"未知品类: {key}")
    return shopping_repo.list_items(key, series, brand, price_max)


@router.get("/{key}/{item_id}")
def get_item(key: str, item_id: int):
    if key not in S.SPECIFIC:
        raise HTTPException(404, f"未知品类: {key}")
    return shopping_repo.get_item(key, item_id)


@router.post("/{key}/import")
def import_items(key: str, items: list[dict] = Body(...)):
    if key not in S.SPECIFIC:
        raise HTTPException(404, f"未知品类: {key}")
    for it in items:
        it["_table"] = key
    n = shopping_repo.bulk_upsert(items)
    return {"ok": True, "count": n}
