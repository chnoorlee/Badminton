"""赛事 API：系列 + 历届赛事目录（中羽在线数据源）。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter

from . import tour_repo

router = APIRouter(prefix="/tournament", tags=["tournament"])


@router.get("/series")
def series():
    return tour_repo.list_series()


@router.get("/events")
def events(series_id: Optional[int] = None):
    return tour_repo.list_events(series_id)


@router.get("/counts")
def counts():
    return tour_repo.counts()


@router.get("/event/{tid}")
def event_detail(tid: int):
    """单届详情:event(含级别/地点/起止)+ 有对阵的日期 + 名单/对阵计数。"""
    return tour_repo.event_detail(tid)


@router.get("/entries")
def entries(tid: int, type: Optional[int] = None):
    """某届名单/种子(可按项目 type=6..10 过滤)。"""
    return tour_repo.list_entries(tid, type)


@router.get("/matches")
def matches(tid: int, date: Optional[str] = None):
    """某届对阵(可按日期过滤)。"""
    return tour_repo.list_matches(tid, date)
