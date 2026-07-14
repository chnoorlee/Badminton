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
