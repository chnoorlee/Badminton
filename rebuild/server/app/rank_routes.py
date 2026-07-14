"""天梯 API:双轨排行榜 + Elo 结算 + BWF 导入。"""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter

from . import rank_repo
from .rank_schemas import Player, ProImport

router = APIRouter(prefix="/rank", tags=["rank"])


@router.get("/players")
def players(kind: Optional[str] = None):
    """全部选手,可按 kind=amateur|pro 过滤。"""
    return rank_repo.list_players(kind)


@router.post("/players")
def register(p: Player):
    """个人注册:创建 amateur(默认,带初始 Elo 1200) 或 pro 选手。"""
    return rank_repo.register_player(p)


@router.get("/player/{pid}")
def player(pid: int):
    """单个选手 + Elo 变动历史(趋势曲线用)。"""
    return {"player": rank_repo.get_player(pid), "elo_history": rank_repo.elo_history(pid)}


@router.get("/leaderboard/amateur")
def lb_amateur():
    """业余 Elo 榜(降序)。"""
    return rank_repo.leaderboard_amateur()


@router.get("/leaderboard/pro")
def lb_pro(category: Optional[str] = None):
    """职业 BWF 榜,可按 category=MS|WS|MD|WD|XD 过滤。"""
    return rank_repo.leaderboard_pro(category)


@router.post("/settle/{match_id}")
def settle(match_id: int):
    """结算一场对局的 Elo(需该对局已有 winner)。返回双方新分 + delta。"""
    return rank_repo.settle_elo(match_id)


@router.post("/pro/import")
def pro_import(p: ProImport):
    """导入/更新一个 BWF 职业选手(爬虫或手录调这个)。"""
    return rank_repo.import_pro(p)


@router.post("/pro/seed")
def pro_seed():
    """把手录的 BWF 明星 seed 灌进库(离线兜底)。"""
    return rank_repo.seed_pros()


@router.post("/pro/crawl")
def pro_crawl(category: str = "MS"):
    """爬 BWF 官网真实排名入库(headless Edge 过 Cloudflare)。category=MS|WS|MD|WD|XD。"""
    return rank_repo.crawl_and_import(category)
