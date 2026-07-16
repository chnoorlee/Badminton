"""场馆端(B 端)数据契约：场地 / 教练 / 竞赛 / 对局 / 计分。"""
from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field

# ---- 得分原因预制按钮(前端渲染,后端只存 key/label) ----
# 统一「本方为什么得分」视角:点某方按钮 = 该方 +1,原因都是对方失误或本方制胜。
# (旧版「未接到/发球违例」是本方视角,语义会反;「失误」与出界/下网重复,已删。)
SCORE_REASONS = [
    {"key": "out", "label": "对方出界", "icon": "move-up-right"},
    {"key": "net", "label": "对方下网", "icon": "arrow-down-to-line"},
    {"key": "miss", "label": "对方未接到", "icon": "wind"},
    {"key": "service_fault", "label": "对方发球违例", "icon": "flag"},
    {"key": "foul", "label": "对方违例", "icon": "alert-triangle"},
    {"key": "winner", "label": "本方制胜球", "icon": "zap"},
]

# ---- 分制预设(目标分/领先分/封顶,局数由 BEST_OF_OPTIONS 独立选) ----
FORMAT_PRESETS = [
    {"key": "21", "label": "21分制 (21/2/封顶30)", "target_points": 21, "win_by": 2, "cap_points": 30, "best_of": 3},
    {"key": "15", "label": "15分制 (15/2/无封顶)", "target_points": 15, "win_by": 2, "cap_points": None, "best_of": 3},
    {"key": "11", "label": "11分制 (11/2/无封顶)", "target_points": 11, "win_by": 2, "cap_points": None, "best_of": 5},
]

# ---- 局数(独立于分制) ----
BEST_OF_OPTIONS = [
    {"value": 1, "label": "1 局定胜负 (bo1)"},
    {"value": 3, "label": "三局两胜 (bo3)"},
    {"value": 5, "label": "五局三胜 (bo5)"},
    {"value": 7, "label": "七局四胜 (bo7)"},
]

# ---- 馆内场地占用状态(5 类,带配色供前端场地图) ----
COURT_STATES = [
    {"key": "空闲", "color": "#2f3138", "busy": False},          # 深灰 = 未使用
    {"key": "场内训练", "color": "#4DA3FF", "busy": True},        # 蓝 = 场内训练
    {"key": "场馆组织竞赛", "color": "#FF2D2D", "busy": True},    # 红 = 本馆竞赛
    {"key": "社会人员预定", "color": "#FFB020", "busy": True},    # 琥珀 = 已被预定(未到场)
    {"key": "社会人员运动", "color": "#22E0A1", "busy": True},    # 绿 = 社会散客在打
]
COURT_STATE_KEYS = [s["key"] for s in COURT_STATES]
BUSY_STATES = [s["key"] for s in COURT_STATES if s["busy"]]


class CourtUnit(BaseModel):
    id: Optional[int] = None
    venue_id: int = 1
    no: int                          # 场地编号 #1、#2…
    status: str = "空闲"             # 见 COURT_STATES
    note: str = ""                   # 备注:谁在用 / 竞赛名 / 预定人


class CourtStatusUpdate(BaseModel):
    status: str
    note: str = ""


class Court(BaseModel):
    id: Optional[int] = None
    name: str
    status: str = "空闲"          # 空闲 / 使用中 / 维护
    price_per_hour: int = 0
    tags: str = ""


class Coach(BaseModel):
    id: Optional[int] = None
    name: str
    level: str = ""               # 如 国家级/一级/教练助理
    specialty: str = ""           # 专长:杀球/双打/青少年…
    phone: str = ""
    status: str = "在职"          # 在职 / 休假 / 离职


class Competition(BaseModel):
    id: Optional[int] = None
    name: str
    category: str = "单打"        # 单打 / 双打 / 混双
    target_points: int = 21
    win_by: int = 2
    cap_points: Optional[int] = 30
    best_of: int = 3
    status: str = "报名中"        # 报名中 / 进行中 / 结束
    start_time: str = ""          # 开赛时间
    signup_open: str = ""         # 报名开放时间
    registered: int = 0           # 报名人数


class MatchCreate(BaseModel):
    competition_id: Optional[int] = None
    court_id: Optional[int] = None
    referee: str = ""
    side_a: str
    side_b: str
    # 赛制:不传则继承竞赛;都不传用 21 制默认
    target_points: Optional[int] = None
    win_by: Optional[int] = None
    cap_points: Optional[int] = None
    best_of: Optional[int] = None


class Match(BaseModel):
    id: int
    competition_id: Optional[int] = None
    court_id: Optional[int] = None
    referee: str = ""
    side_a: str
    side_b: str
    target_points: int
    win_by: int
    cap_points: Optional[int] = None
    best_of: int
    score_a: int = 0
    score_b: int = 0
    games_a: int = 0
    games_b: int = 0
    current_game: int = 1
    status: str = "未开始"        # 未开始 / 进行中 / 结束
    winner: Optional[str] = None  # 'a' / 'b'


class ScoreRequest(BaseModel):
    side: Literal["a", "b"]
    reason: str = ""


# ---- 定场(C 端消费者预定):整点 1 小时时段,08:00–22:00 ----
BOOKING_SLOTS = [f"{h:02d}:00-{h + 1:02d}:00" for h in range(8, 22)]


class BookingCreate(BaseModel):
    venue_id: int
    court_no: int
    date: str                     # YYYY-MM-DD
    slot: str                     # 见 BOOKING_SLOTS
    booker: str
    phone: str = ""


class Booking(BaseModel):
    id: int
    venue_id: int
    court_no: int
    date: str
    slot: str
    booker: str
    phone: str = ""
    status: str = "已预定"        # 已预定 / 已取消
