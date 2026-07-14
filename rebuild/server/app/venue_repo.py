"""场馆端数据层：场地/教练/竞赛 CRUD + 对局计分。

计分核心：一场对局的比分状态 = 重放它的全部 score_event 得到。
所以「得分」= 追加事件后重放；「撤销」= 删最后事件后重放 —— 撤销天然正确。
复用 repo 的双后端 _conn（SQLite / SQL Server）。
"""
from __future__ import annotations

import statistics
import time
from typing import Optional

from .repo import BACKEND, _conn
from .venue_schemas import Coach, Competition, Court, MatchCreate


# ---------- 通用 CRUD ----------
def _dicts(cur) -> list[dict]:
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _dict(cur) -> Optional[dict]:
    cols = [d[0] for d in cur.description]
    row = cur.fetchone()
    return dict(zip(cols, row)) if row else None


def _insert(table: str, data: dict) -> int:
    cols = ",".join(data)
    ph = ",".join("?" for _ in data)
    conn = _conn()
    try:
        cur = conn.cursor()
        if BACKEND == "mssql":
            cur.execute(
                f"INSERT INTO {table}({cols}) OUTPUT INSERTED.id VALUES({ph})",
                tuple(data.values()),
            )
            new_id = int(cur.fetchone()[0])
        else:
            cur.execute(f"INSERT INTO {table}({cols}) VALUES({ph})", tuple(data.values()))
            new_id = int(cur.lastrowid)
        conn.commit()
        return new_id
    finally:
        conn.close()


def _list(table: str, order: str = "ORDER BY id", where: str = "", params: tuple = ()) -> list[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT * FROM {table} {where} {order}", params)
        return _dicts(cur)
    finally:
        conn.close()


def _get(table: str, row_id: int) -> Optional[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT * FROM {table} WHERE id=?", (row_id,))
        return _dict(cur)
    finally:
        conn.close()


def _update(table: str, row_id: int, data: dict) -> None:
    sets = ",".join(f"{k}=?" for k in data)
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"UPDATE {table} SET {sets} WHERE id=?", (*data.values(), row_id))
        conn.commit()
    finally:
        conn.close()


# ---------- 场地 ----------
def create_court(c: Court) -> dict:
    cid = _insert("venue_court", {"name": c.name, "status": c.status,
                                  "price_per_hour": c.price_per_hour, "tags": c.tags,
                                  "created_ts": time.time()})
    return _get("venue_court", cid)


def list_courts() -> list[dict]:
    return _list("venue_court")


def court_stats() -> list[dict]:
    """每个球馆的 Elo 范围(业余) + 在场 pro,供「附近球馆」卡。"""
    out = []
    for c in _list("venue_court", where="WHERE distance_km IS NOT NULL"):
        ams = _list("player", where="WHERE venue_id=? AND player_type='amateur'", params=(c["id"],))
        elos = [int(p["elo"]) for p in ams if p["elo"] is not None]
        pros = _list("player", where="WHERE venue_id=? AND player_type='pro'", params=(c["id"],))
        # 水平区间用高斯 99%(μ±2.576σ),甩掉两头离群;不用 min~max 极值
        if len(elos) >= 2:
            mu, sigma = statistics.mean(elos), statistics.pstdev(elos)
            lo = max(100, round(mu - 2.576 * sigma))
            hi = min(10000, round(mu + 2.576 * sigma))
        elif elos:
            lo = hi = elos[0]
        else:
            lo = hi = None
        out.append({
            "id": c["id"], "name": c["name"], "distance_km": c.get("distance_km"),
            "price_per_hour": c["price_per_hour"], "rating": c.get("rating"),
            "open_slot": c.get("open_slot"), "tags": c.get("tags"),
            "player_count": len(ams),
            "elo_low": lo, "elo_high": hi,
            "elo_avg": round(sum(elos) / len(elos)) if elos else None,
            "pros": [{"name": p["name"], "bwf_rank": p["bwf_rank"],
                      "bwf_category": p["bwf_category"], "country": p["country"]} for p in pros],
        })
    return out


def update_court(court_id: int, data: dict) -> Optional[dict]:
    _update("venue_court", court_id, data)
    return _get("venue_court", court_id)


# ---------- 教练 ----------
def create_coach(c: Coach) -> dict:
    cid = _insert("coach", {"name": c.name, "level": c.level, "specialty": c.specialty,
                            "phone": c.phone, "status": c.status, "created_ts": time.time()})
    return _get("coach", cid)


def list_coaches() -> list[dict]:
    return _list("coach")


def update_coach(coach_id: int, data: dict) -> Optional[dict]:
    _update("coach", coach_id, data)
    return _get("coach", coach_id)


# ---------- 竞赛 ----------
def create_competition(c: Competition) -> dict:
    cid = _insert("competition", {"name": c.name, "category": c.category,
                                  "target_points": c.target_points, "win_by": c.win_by,
                                  "cap_points": c.cap_points, "best_of": c.best_of,
                                  "status": c.status, "start_time": c.start_time,
                                  "created_ts": time.time()})
    return _get("competition", cid)


def list_competitions() -> list[dict]:
    return _list("competition")


def update_competition(comp_id: int, data: dict) -> Optional[dict]:
    _update("competition", comp_id, data)
    return _get("competition", comp_id)


# ---------- 对局 + 计分 ----------
def create_match(m: MatchCreate) -> dict:
    tp, wb, cap, bo = m.target_points, m.win_by, m.cap_points, m.best_of
    if m.competition_id and tp is None:
        comp = _get("competition", m.competition_id)
        if comp:
            tp, wb, cap, bo = comp["target_points"], comp["win_by"], comp["cap_points"], comp["best_of"]
    tp = tp or 21
    wb = wb or 2
    bo = bo or 3
    mid = _insert("game_match", {
        "competition_id": m.competition_id, "court_id": m.court_id, "referee": m.referee,
        "side_a": m.side_a, "side_b": m.side_b,
        "target_points": tp, "win_by": wb, "cap_points": cap, "best_of": bo,
        "score_a": 0, "score_b": 0, "games_a": 0, "games_b": 0, "current_game": 1,
        "status": "未开始", "winner": None, "created_ts": time.time(),
    })
    return _get("game_match", mid)


def get_match(match_id: int) -> Optional[dict]:
    return _get("game_match", match_id)


def list_matches(competition_id: Optional[int] = None) -> list[dict]:
    if competition_id:
        return _list("game_match", where="WHERE competition_id=?", params=(competition_id,))
    return _list("game_match")


def start_match(match_id: int) -> Optional[dict]:
    _update("game_match", match_id, {"status": "进行中"})
    return _get("game_match", match_id)


def list_events(match_id: int) -> list[dict]:
    return _list("score_event", order="ORDER BY id", where="WHERE match_id=?", params=(match_id,))


def _game_over(hi: int, lo: int, target: int, win_by: int, cap: Optional[int]) -> bool:
    if cap and hi >= cap:      # 封顶分:先到即胜(如 29 平后 30 胜)
        return True
    return hi >= target and (hi - lo) >= win_by


def _replay(sides: list[str], target: int, win_by: int, cap: Optional[int], best_of: int) -> dict:
    need = best_of // 2 + 1
    sa = sb = ga = gb = 0
    cur = 1
    status, winner = "进行中", None
    for s in sides:
        if winner:
            break
        if s == "a":
            sa += 1
        else:
            sb += 1
        if _game_over(max(sa, sb), min(sa, sb), target, win_by, cap):
            if sa > sb:
                ga += 1
            else:
                gb += 1
            if ga >= need:
                winner, status = "a", "结束"
            elif gb >= need:
                winner, status = "b", "结束"
            else:
                sa = sb = 0
                cur += 1
    return {"score_a": sa, "score_b": sb, "games_a": ga, "games_b": gb,
            "current_game": cur, "status": status, "winner": winner}


def _sides(match_id: int) -> list[str]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT side FROM score_event WHERE match_id=? ORDER BY id", (match_id,))
        return [r[0] for r in cur.fetchall()]
    finally:
        conn.close()


def _apply_state(match_id: int, st: dict) -> None:
    _update("game_match", match_id, {k: st[k] for k in
            ("score_a", "score_b", "games_a", "games_b", "current_game", "status", "winner")})


def score(match_id: int, side: str, reason: str) -> Optional[dict]:
    m = _get("game_match", match_id)
    if not m or m["winner"]:
        return m
    sides = _sides(match_id) + [side]
    st = _replay(sides, m["target_points"], m["win_by"], m["cap_points"], m["best_of"])
    _insert("score_event", {"match_id": match_id, "side": side, "reason": reason,
                            "score_a": st["score_a"], "score_b": st["score_b"], "ts": time.time()})
    if m["status"] == "未开始":
        st_status = "进行中" if not st["winner"] else "结束"
        st = {**st, "status": st_status}
    _apply_state(match_id, st)
    result = _get("game_match", match_id)
    # 对局刚打完(有 winner 且未结算)→ 自动汇总到天梯 Elo
    if result and result.get("winner") and not result.get("settled"):
        from . import rank_repo
        rank_repo.settle_elo(match_id)
        result = _get("game_match", match_id)
    return result


def undo(match_id: int) -> Optional[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT MAX(id) FROM score_event WHERE match_id=?", (match_id,))
        row = cur.fetchone()
        if row and row[0] is not None:
            cur.execute("DELETE FROM score_event WHERE id=?", (row[0],))
            conn.commit()
    finally:
        conn.close()
    m = _get("game_match", match_id)
    if not m:
        return None
    st = _replay(_sides(match_id), m["target_points"], m["win_by"], m["cap_points"], m["best_of"])
    _apply_state(match_id, st)
    # 撤销致 winner 消失且此前已结算 → 回滚天梯 Elo
    if m.get("settled") and not st["winner"]:
        from . import rank_repo
        rank_repo.unsettle(match_id)
    return _get("game_match", match_id)
