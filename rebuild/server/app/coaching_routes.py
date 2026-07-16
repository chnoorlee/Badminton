"""教学 API:分类体系 + 分类视频查询 + 灌入接口(数据接入预留)。

  GET  /coaching/taxonomy         分类 + 难度 + 各分类视频数(前端筛选)
  GET  /coaching/videos           按 category/level 筛选的教学视频(无头播放器消费)
  POST /coaching/videos/import    灌入已分类教学视频(预留接口,分类器输出→入库)
"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Body

from . import coaching_repo

router = APIRouter(prefix="/coaching", tags=["coaching"])


@router.get("/taxonomy")
def taxonomy():
    return coaching_repo.taxonomy()


@router.get("/videos")
def list_videos(category: Optional[str] = None, level: Optional[str] = None):
    return coaching_repo.list_videos(category, level)


@router.post("/videos/import")
def import_videos(items: list[dict] = Body(...)):
    n = coaching_repo.import_videos(items)
    return {"ok": True, "count": n}
