"""FastAPI 入口。区赛级别：单机、同步、无鉴权。

启动(conda base)：
  conda activate base
  pip install -r requirements.txt
  uvicorn app.main:app --reload --port 8077
"""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import agent, repo
from .ollama_client import OLLAMA_MODEL, ping
from .schemas import DecideRequest, DecideResponse, FeedbackEvent
from .venue_routes import router as venue_router
from .rank_routes import router as rank_router
from .shopping_routes import router as shopping_router
from .tour_routes import router as tour_router
from .coaching_routes import router as coaching_router
from . import shopping_repo
from . import tour_repo
from . import coaching_repo

app = FastAPI(title="羽球 Feed Agent", version="0.3.0")

# 允许本地 Next 前端跨域
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 启动即建表(SQLite;切 SQL Server 见 repo.py 顶部说明)
repo.init_db()
shopping_repo.init_shop()  # 选购:8 张品类表
tour_repo.init_tour()      # 赛事:系列 + 历届
from . import venue_repo   # noqa: E402
venue_repo.init_floor()    # 场馆:馆内场地 + 竞赛报名 + 教练种子
venue_repo.init_booking()  # 定场:C 端预定表
coaching_repo.init_coaching()  # 教学:分类视频表(+ sample 种子)

# 场馆端(B 端)路由:场地/教练/竞赛/对局/计分
app.include_router(venue_router)
# 天梯:业余 Elo + 职业 BWF 双轨
app.include_router(rank_router)
# 选购:多品牌装备(YONEX/VICTOR/KUMPOO 官网数据源)
app.include_router(shopping_router)
# 赛事:系列 + 历届(中羽在线数据源)
app.include_router(tour_router)
# 教学:羽毛球教学视频(分类接入 + 无头播放器消费)
app.include_router(coaching_router)


@app.get("/health")
async def health():
    return {"ok": True, "ollama": await ping(), "model": OLLAMA_MODEL}


@app.post("/feed/decide", response_model=DecideResponse)
async def feed_decide(req: DecideRequest):
    """用户搜关键词/进入 → agent 判意图选卡(读 pref/content_bias) → CardEntry[]。"""
    return await agent.decide(req)


@app.post("/feed/feedback")
async def feed_feedback(event: FeedbackEvent):
    """埋点落库 + 增量更新 pref/content_bias(观看时长% 驱动)，返回更新后画像。"""
    return {"ok": True, **repo.apply_feedback(event)}


@app.get("/feed/profile/{user_id}")
async def feed_profile(user_id: str):
    """查看某用户当前画像(调试用)：内容域偏置 a + 各卡类型偏好。"""
    return {"userId": user_id, "content_bias": repo.get_bias(user_id), "pref": repo.get_pref(user_id)}
