"""卡片层 / feed 接口的数据契约（与前端 lib/cards/types.ts 对齐）。"""
from __future__ import annotations

from enum import Enum
from typing import Any, Literal, Optional

from pydantic import BaseModel, Field


class CardType(str, Enum):
    shopping = "shopping"      # 装备/购物
    tournament = "tournament"  # 赛事
    venue = "venue"            # 场馆/约球
    coaching = "coaching"      # 教学


class MiniProgramLink(BaseModel):
    appId: str
    path: str
    params: dict[str, str] = Field(default_factory=dict)


class Hook(BaseModel):
    """卡片钩子区：3 秒抓眼球的内容。"""
    title: str
    metric: Optional[str] = None
    image: Optional[str] = None


class CardEntry(BaseModel):
    """服务器推给卡片层的一张卡（动态）。前端按 type 找组件渲染。"""
    id: str
    type: CardType
    title: str
    hook: Hook
    preview: dict[str, Any] = Field(default_factory=dict)
    deeplink: MiniProgramLink
    keywords: list[str] = Field(default_factory=list)
    intentTag: Literal["direct", "recommend"] = "recommend"
    expectedDwellMs: int = 4000  # watch_ratio 的分母基准


class DecideRequest(BaseModel):
    query: str = ""                     # 用户搜索关键词（空=冷启动泛刷）
    userId: str = "anon"
    context: dict[str, Any] = Field(default_factory=dict)  # 时间/场景等


class DecideResponse(BaseModel):
    cards: list[CardEntry]
    cursor: Optional[str] = None
    intent: dict[str, Any] = Field(default_factory=dict)   # {type, confidence}
    mode: Literal["direct", "recommend"] = "recommend"
    reason: str = ""


class FeedbackEvent(BaseModel):
    """卡片消费埋点（喂给打分 / feedback-loop）。"""
    userId: str = "anon"
    cardId: str
    cardType: CardType
    action: Literal[
        "impression", "open_miniapp", "jump", "ignore", "fast_skip"
    ]
    dwellMs: int = 0
    consumption: float = 0.0   # 观看时长百分比 0~1（流媒体核心特征）
    visibleRatio: float = 0.0
