"""天梯双轨制契约。

两类选手:
  amateur 普通用户 → 自研 Elo(基于场馆端真实对局结算)
  pro     职业选手 → 羽联 BWF 世界排名积分(爬取,爬虫就绪前用手录 seed)
不用段位分层。pro 前端带「金边红底」标识。
"""
from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel

# Elo 参数(范围 100~10000 拉开区分度;初始 1000)
ELO_INIT = 1000
ELO_MIN = 100
ELO_MAX = 10000
ELO_DIVISOR = 800.0    # 放大,允许更大分布跨度


def k_factor(match_count: int, elo: int) -> int:
    """K 分档:新手快速定位 → 高手稳定(放大约 8x 以匹配 100~10000 范围)。"""
    if match_count < 30:
        return 320
    if elo >= 5000:
        return 80
    return 160


def clamp_elo(v: float) -> int:
    return max(ELO_MIN, min(ELO_MAX, int(round(v))))


class Player(BaseModel):
    id: Optional[int] = None
    name: str
    player_type: Literal["amateur", "pro"] = "amateur"
    # amateur
    elo: int = ELO_INIT
    match_count: int = 0
    win_count: int = 0
    play_style: str = ""
    # pro (BWF)
    bwf_id: str = ""
    bwf_rank: Optional[int] = None
    bwf_points: Optional[int] = None
    bwf_category: str = ""       # MS/WS/MD/WD/XD
    country: str = ""


class ProImport(BaseModel):
    """爬虫/手录导入一个 BWF 职业选手。"""
    name: str
    country: str = ""
    bwf_rank: Optional[int] = None
    bwf_points: Optional[int] = None
    bwf_category: str = "MS"
    bwf_id: str = ""


# 手录 BWF 明星 seed(近似 2024 世界排名;爬虫就绪后由真实数据覆盖)
SEED_PRO: list[dict] = [
    # 男单 MS
    {"name": "石宇奇 Shi Yuqi", "country": "中国", "bwf_rank": 1, "bwf_points": 104300, "bwf_category": "MS"},
    {"name": "Anders Antonsen", "country": "丹麦", "bwf_rank": 2, "bwf_points": 98900, "bwf_category": "MS"},
    {"name": "安赛龙 Viktor Axelsen", "country": "丹麦", "bwf_rank": 3, "bwf_points": 97400, "bwf_category": "MS"},
    {"name": "Kunlavut Vitidsarn", "country": "泰国", "bwf_rank": 4, "bwf_points": 90200, "bwf_category": "MS"},
    {"name": "Jonatan Christie", "country": "印尼", "bwf_rank": 5, "bwf_points": 85600, "bwf_category": "MS"},
    # 女单 WS
    {"name": "安洗莹 An Se Young", "country": "韩国", "bwf_rank": 1, "bwf_points": 111500, "bwf_category": "WS"},
    {"name": "王祉怡 Wang Zhiyi", "country": "中国", "bwf_rank": 2, "bwf_points": 96200, "bwf_category": "WS"},
    {"name": "山口茜 Akane Yamaguchi", "country": "日本", "bwf_rank": 3, "bwf_points": 91800, "bwf_category": "WS"},
    {"name": "陈雨菲 Chen Yufei", "country": "中国", "bwf_rank": 4, "bwf_points": 88400, "bwf_category": "WS"},
    {"name": "Carolina Marin", "country": "西班牙", "bwf_rank": 5, "bwf_points": 83100, "bwf_category": "WS"},
]
