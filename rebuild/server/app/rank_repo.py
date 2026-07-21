"""天梯数据层:Elo 结算(业余) + BWF 导入(职业) + 排行榜。

Elo 用场馆端真实对局(game_match winner)结算——原 demo 是硬编码假数据,这里是真算。
复用 venue_repo 的 CRUD helper。
"""
from __future__ import annotations

import time

from .rank_schemas import ELO_DIVISOR, ELO_INIT, Player, ProImport, SEED_PRO, clamp_elo, k_factor
from .venue_repo import _conn, _get, _insert, _list, _update


def expected(ra: int, rb: int) -> float:
    """Elo 期望胜率。"""
    return 1.0 / (1.0 + 10 ** ((rb - ra) / ELO_DIVISOR))


# ---------- 选手 ----------
def list_players(ptype: str | None = None) -> list[dict]:
    if ptype:
        return _list("player", where="WHERE player_type=?", params=(ptype,))
    return _list("player")


def get_player(pid: int) -> dict | None:
    return _get("player", pid)


def register_player(p: Player) -> dict:
    """个人注册:创建 amateur(带初始 Elo) 或 pro(带 BWF 字段) 选手。"""
    now = time.time()
    is_pro = p.player_type == "pro"
    pid = _insert("player", {
        "name": p.name, "player_type": p.player_type,
        "elo": None if is_pro else (p.elo or ELO_INIT),
        "match_count": 0, "win_count": 0, "play_style": p.play_style,
        "bwf_id": p.bwf_id, "bwf_rank": p.bwf_rank, "bwf_points": p.bwf_points,
        "bwf_category": p.bwf_category, "country": p.country,
        "created_ts": now, "updated_ts": now,
    })
    return _get("player", pid)


def get_or_create_amateur(name: str) -> dict:
    rows = _list("player", where="WHERE name=? AND player_type='amateur'", params=(name,))
    if rows:
        return rows[0]
    now = time.time()
    pid = _insert("player", {
        "name": name, "player_type": "amateur", "elo": ELO_INIT,
        "match_count": 0, "win_count": 0, "play_style": "",
        "bwf_id": "", "bwf_rank": None, "bwf_points": None, "bwf_category": "", "country": "",
        "created_ts": now, "updated_ts": now,
    })
    return _get("player", pid)


# ---------- Elo 结算 ----------
def is_pro(name: str) -> dict | None:
    """isPro 过滤器:该名字是不是职业选手(pro 是 Tag,不参与 Elo 运算)。"""
    rows = _list("player", where="WHERE name=? AND player_type='pro'", params=(name,))
    return rows[0] if rows else None


def challenge_reward(bwf_rank: int | None) -> int:
    """业余赢 pro 的挑战奖励,挂钩 BWF 世界排名:第1名 +800 → 第50名 +200。"""
    if not bwf_rank:
        return 300
    return int(max(200, round(800 - (bwf_rank - 1) * (600 / 49))))


def settle_elo(match_id: int) -> dict | None:
    """一场对局结算。激烈度系数放大/收缩变动;业余 vs pro 走 isPro 分支(pro 不动)。"""
    m = _get("game_match", match_id)
    if not m or not m.get("winner"):
        return None
    if m.get("settled"):
        return {"already_settled": True, "match_id": match_id}

    from .timeline import build_timeline
    tl = build_timeline(match_id)
    intensity = tl["intensity"] if tl else 0.3
    factor = 0.6 + 0.8 * intensity          # 激烈翻倍、一边倒打折
    now = time.time()
    a_pro, b_pro = is_pro(m["side_a"]), is_pro(m["side_b"])

    # ---- ① 双方业余:标准 Elo × 激烈度系数 ----
    if not a_pro and not b_pro:
        pa = get_or_create_amateur(m["side_a"])
        pb = get_or_create_amateur(m["side_b"])
        ra, rb = int(pa["elo"]), int(pb["elo"])
        ea = expected(ra, rb)
        sa = 1 if m["winner"] == "a" else 0
        ka = k_factor(pa["match_count"], ra) * factor
        kb = k_factor(pb["match_count"], rb) * factor
        na = clamp_elo(ra + ka * (sa - ea))
        nb = clamp_elo(rb + kb * ((1 - sa) - (1 - ea)))
        _update("player", pa["id"], {"elo": na, "match_count": pa["match_count"] + 1,
                                     "win_count": pa["win_count"] + sa, "updated_ts": now})
        _update("player", pb["id"], {"elo": nb, "match_count": pb["match_count"] + 1,
                                     "win_count": pb["win_count"] + (1 - sa), "updated_ts": now})
        _insert("elo_history", {"player_id": pa["id"], "match_id": match_id,
                                "elo_before": ra, "elo_after": na, "delta": na - ra, "ts": now})
        _insert("elo_history", {"player_id": pb["id"], "match_id": match_id,
                                "elo_before": rb, "elo_after": nb, "delta": nb - rb, "ts": now})
        _update("game_match", match_id, {"player_a_id": pa["id"], "player_b_id": pb["id"], "settled": 1})
        return {"mode": "amateur", "intensity": intensity,
                "a": {"name": pa["name"], "elo": na, "delta": na - ra},
                "b": {"name": pb["name"], "elo": nb, "delta": nb - rb}}

    # ---- ② 双方都 pro:都是 Tag,不动 ----
    if a_pro and b_pro:
        _update("game_match", match_id, {"settled": 1})
        return {"mode": "both_pro", "match_id": match_id}

    # ---- ③ 业余 vs pro:pro 不动,业余只赚不亏 ----
    if a_pro:
        pro, am_name, am_side = a_pro, m["side_b"], "b"
    else:
        pro, am_name, am_side = b_pro, m["side_a"], "a"
    am = get_or_create_amateur(am_name)
    ra = int(am["elo"])
    am_won = m["winner"] == am_side
    if am_won:
        delta = round(challenge_reward(pro["bwf_rank"]) * factor)   # 挑战奖励 × 激烈度
    else:
        delta = round(30 * intensity)                              # 安慰分 × 激烈度(碾压输给 0)
    na = clamp_elo(ra + delta)
    _update("player", am["id"], {"elo": na, "match_count": am["match_count"] + 1,
                                 "win_count": am["win_count"] + (1 if am_won else 0), "updated_ts": now})
    _insert("elo_history", {"player_id": am["id"], "match_id": match_id,
                            "elo_before": ra, "elo_after": na, "delta": na - ra, "ts": now})
    _update("game_match", match_id,
            {("player_a_id" if am_side == "a" else "player_b_id"): am["id"], "settled": 1})
    return {"mode": "vs_pro", "pro": pro["name"], "amateur": am["name"],
            "amateur_won": am_won, "intensity": intensity, "delta": na - ra, "elo": na}


def elo_history(pid: int) -> list[dict]:
    return _list("elo_history", order="ORDER BY id", where="WHERE player_id=?", params=(pid,))


def unsettle(match_id: int) -> None:
    """回滚一场已结算对局的 Elo(撤销用):增量减 delta + 删 elo_history + settled=0。"""
    rows = _list("elo_history", where="WHERE match_id=?", params=(match_id,))
    now = time.time()
    for h in rows:
        p = _get("player", h["player_id"])
        if not p:
            continue
        _update("player", h["player_id"], {
            "elo": int(p["elo"]) - h["delta"],
            "match_count": max(0, p["match_count"] - 1),
            "win_count": max(0, p["win_count"] - (1 if h["delta"] > 0 else 0)),
            "updated_ts": now,
        })
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM elo_history WHERE match_id=?", (match_id,))
        conn.commit()
    finally:
        conn.close()
    _update("game_match", match_id, {"settled": 0})


# ---------- 排行榜 ----------
def leaderboard_amateur() -> list[dict]:
    return _list("player", order="ORDER BY elo DESC", where="WHERE player_type='amateur'")


def leaderboard_pro(category: str | None = None) -> list[dict]:
    if category:
        return _list("player", order="ORDER BY bwf_rank ASC",
                     where="WHERE player_type='pro' AND bwf_category=?", params=(category,))
    return _list("player", order="ORDER BY bwf_category, bwf_rank ASC",
                 where="WHERE player_type='pro'")


# ---------- BWF 职业选手导入(爬虫/手录) ----------
def import_pro(p: ProImport) -> dict:
    rows = _list("player", where="WHERE name=? AND player_type='pro'", params=(p.name,))
    now = time.time()
    if rows:
        _update("player", rows[0]["id"], {"bwf_rank": p.bwf_rank, "bwf_points": p.bwf_points,
                "bwf_category": p.bwf_category, "country": p.country, "bwf_id": p.bwf_id, "updated_ts": now})
        return _get("player", rows[0]["id"])
    pid = _insert("player", {
        "name": p.name, "player_type": "pro", "elo": None,
        "match_count": 0, "win_count": 0, "play_style": "",
        "bwf_id": p.bwf_id, "bwf_rank": p.bwf_rank, "bwf_points": p.bwf_points,
        "bwf_category": p.bwf_category, "country": p.country,
        "created_ts": now, "updated_ts": now,
    })
    return _get("player", pid)


def seed_pros() -> list[dict]:
    """把手录 SEED_PRO 灌进库(幂等)。离线兜底用。"""
    for s in SEED_PRO:
        import_pro(ProImport(**s))
    return leaderboard_pro()


def crawl_and_import(category: str = "MS") -> dict:
    """爬 BWF 官网真实排名 → 全量刷新入库(headless Edge 过 Cloudflare)。"""
    from . import bwf_crawler
    players = bwf_crawler.crawl(category)
    if players:
        # 全量替换:先清该类别旧 pro(含手录 seed),避免名字格式不同导致重复/过期
        conn = _conn()
        try:
            cur = conn.cursor()
            cur.execute("DELETE FROM player WHERE player_type='pro' AND bwf_category=?", (category,))
            conn.commit()
        finally:
            conn.close()
        for p in players:
            import_pro(ProImport(**p))
    return {"category": category, "imported": len(players), "top": players[:5]}


def crawl_all_import() -> dict:
    """一次会话抓全 5 类(MS/WS/MD/WD/XD) → 各类全量刷新入库。"""
    from . import bwf_crawler
    data = bwf_crawler.crawl_all()
    summary: dict[str, int] = {}
    for cat, players in data.items():
        if not players:
            summary[cat] = 0
            continue
        conn = _conn()
        try:
            cur = conn.cursor()
            cur.execute("DELETE FROM player WHERE player_type='pro' AND bwf_category=?", (cat,))
            conn.commit()
        finally:
            conn.close()
        for p in players:
            import_pro(ProImport(**p))
        summary[cat] = len(players)
    return summary
