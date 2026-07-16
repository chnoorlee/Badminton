"""场馆端(B 端) API 路由：场地 / 教练 / 竞赛 / 对局 / 计分。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Body

from . import venue_repo
from .venue_schemas import (
    BEST_OF_OPTIONS,
    COURT_STATES,
    FORMAT_PRESETS,
    SCORE_REASONS,
    BookingCreate,
    Coach,
    Competition,
    Court,
    CourtStatusUpdate,
    MatchCreate,
    ScoreRequest,
)

router = APIRouter(prefix="/venue", tags=["venue"])


@router.get("/meta")
def meta():
    """前端渲染用:得分原因按钮 + 分制预设 + 局数选项 + 场地状态定义。"""
    return {"score_reasons": SCORE_REASONS, "format_presets": FORMAT_PRESETS,
            "best_of_options": BEST_OF_OPTIONS, "court_states": COURT_STATES}


# ---- 场馆管理台:馆内场地 / 概览 / 对局记录 ----
@router.get("/floor")
def floor():
    """本馆全部物理场地(#1…)及占用状态。"""
    return venue_repo.list_court_units()


@router.get("/summary")
def summary():
    """本馆场地使用概览:总数 / 使用中 / 空闲 / 各状态计数。"""
    return venue_repo.court_summary()


@router.post("/floor/{court_unit_id}/status")
def set_court_status(court_unit_id: int, req: CourtStatusUpdate):
    """改某块场地的占用状态(空闲/训练/竞赛/预定/社会运动)。"""
    return venue_repo.set_court_status(court_unit_id, req.status, req.note)


@router.get("/matches/completed")
def completed_matches(limit: int = 30):
    """已结束对局记录查询。"""
    return venue_repo.completed_matches(limit)


@router.get("/venues/overview")
def venues_overview():
    """服务端运营视图:各球馆的教练 + 场地空闲/使用情况(跨馆聚合)。"""
    return venue_repo.venues_overview()


# ---- 场地 ----
@router.get("/courts")
def list_courts():
    return venue_repo.list_courts()


@router.post("/courts")
def add_court(c: Court):
    return venue_repo.create_court(c)


@router.patch("/courts/{court_id}")
def edit_court(court_id: int, data: dict = Body(...)):
    return venue_repo.update_court(court_id, data)


# ---- 教练 ----
@router.get("/coaches")
def list_coaches():
    return venue_repo.list_coaches()


@router.post("/coaches")
def add_coach(c: Coach):
    return venue_repo.create_coach(c)


@router.patch("/coaches/{coach_id}")
def edit_coach(coach_id: int, data: dict = Body(...)):
    return venue_repo.update_coach(coach_id, data)


# ---- 竞赛 ----
@router.get("/competitions")
def list_competitions():
    return venue_repo.list_competitions()


@router.post("/competitions")
def add_competition(c: Competition):
    return venue_repo.create_competition(c)


@router.patch("/competitions/{comp_id}")
def edit_competition(comp_id: int, data: dict = Body(...)):
    return venue_repo.update_competition(comp_id, data)


# ---- 对局 + 计分(裁判) ----
@router.get("/matches")
def list_matches(competition_id: Optional[int] = None):
    return venue_repo.list_matches(competition_id)


@router.post("/matches")
def add_match(m: MatchCreate):
    return venue_repo.create_match(m)


@router.get("/matches/{match_id}")
def get_match(match_id: int):
    return venue_repo.get_match(match_id)


@router.get("/matches/{match_id}/timeline")
def match_timeline(match_id: int):
    """对局回合时间线 + 激烈度特征(从 score_event 重建,供激烈度评价/卡片素材)。"""
    from .timeline import build_timeline
    return build_timeline(match_id)


@router.get("/matches/{match_id}/analysis")
async def match_analysis(match_id: int):
    """对局分析管线:①得分 ②输赢 ③激烈度(规则算) ④LLM 集成解说。"""
    from .match_pipeline import analyze
    return await analyze(match_id)


@router.get("/courts/stats")
def courts_stats():
    """球馆列表 + 业余 Elo 范围 + 在场 pro(供「附近球馆」卡)。"""
    return venue_repo.court_stats()


@router.get("/matches/{match_id}/events")
def match_events(match_id: int):
    return venue_repo.list_events(match_id)


@router.post("/matches/{match_id}/start")
def start_match(match_id: int):
    return venue_repo.start_match(match_id)


@router.post("/matches/{match_id}/score")
def score(match_id: int, req: ScoreRequest):
    """裁判点一次得分:某方 +1 + 记录原因，返回更新后对局状态。"""
    return venue_repo.score(match_id, req.side, req.reason)


@router.post("/matches/{match_id}/undo")
def undo(match_id: int):
    """撤销上一球(删最后事件后重放，比分自动回退)。"""
    return venue_repo.undo(match_id)


# ---- 定场(C 端消费者预定) ----
@router.get("/booking/config")
def booking_config():
    """定场页初始化:可选球馆 + 时段选项。"""
    return venue_repo.booking_config()


@router.get("/booking/courts")
def booking_courts(venue_id: int):
    """某馆可选场地编号(供选场)。"""
    return venue_repo.venue_courts_for_booking(venue_id)


@router.get("/bookings")
def list_bookings(venue_id: Optional[int] = None, date: Optional[str] = None,
                  booker: Optional[str] = None):
    """查预定:可按馆 / 日期 / 预定人过滤(前端查某馆某日已占 + 我的预定)。"""
    return venue_repo.list_bookings(venue_id, date, booker)


@router.post("/bookings")
def create_booking(bc: BookingCreate):
    """下单预定:冲突则返回 {ok:false}。"""
    return venue_repo.create_booking(bc)


@router.post("/bookings/{booking_id}/cancel")
def cancel_booking(booking_id: int):
    """取消预定(置为已取消)。"""
    return venue_repo.cancel_booking(booking_id)
