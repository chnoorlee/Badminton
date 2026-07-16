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
                                  "signup_open": c.signup_open, "registered": c.registered,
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


# ==================== 场馆管理台(单馆:本馆) ====================
from .venue_schemas import BUSY_STATES  # noqa: E402

HOME_VENUE_ID = 1  # 本馆(场馆端管理的这一个馆)


def _has_column(cur, table: str, col: str) -> bool:
    if BACKEND == "mssql":
        cur.execute("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME=? AND COLUMN_NAME=?",
                    (table, col))
        return cur.fetchone() is not None
    cur.execute(f"PRAGMA table_info({table})")
    return any(r[1] == col for r in cur.fetchall())


def init_floor() -> None:
    """建馆内场地表 + 竞赛报名列 + 首次种子(幂等)。"""
    conn = _conn()
    try:
        cur = conn.cursor()
        # 1) court_unit 表
        if BACKEND == "mssql":
            cur.execute("IF OBJECT_ID('court_unit','U') IS NULL CREATE TABLE court_unit("
                        "id INT IDENTITY(1,1) PRIMARY KEY, venue_id INT, no INT, "
                        "status NVARCHAR(20), note NVARCHAR(120), updated_ts FLOAT)")
        else:
            cur.execute("CREATE TABLE IF NOT EXISTS court_unit("
                        "id INTEGER PRIMARY KEY AUTOINCREMENT, venue_id INTEGER, no INTEGER, "
                        "status TEXT, note TEXT, updated_ts REAL)")
        conn.commit()
        # 2) 竞赛加报名列 + 教练加 venue_id
        for tbl, col, typ in (("competition", "signup_open", "NVARCHAR(40)" if BACKEND == "mssql" else "TEXT"),
                              ("competition", "registered", "INT" if BACKEND == "mssql" else "INTEGER"),
                              ("coach", "venue_id", "INT" if BACKEND == "mssql" else "INTEGER")):
            if not _has_column(cur, tbl, col):
                cur.execute(f"ALTER TABLE {tbl} ADD {'' if BACKEND=='mssql' else 'COLUMN '}{col} {typ}")
                conn.commit()
        cur.execute("UPDATE coach SET venue_id=? WHERE venue_id IS NULL", (HOME_VENUE_ID,))
        conn.commit()
        # 3) 种子:每个球馆铺场地(空则铺)。本馆手工布局,其余按模式铺。
        venues = _list("venue_court")
        home_layout = [
            ("场馆组织竞赛", "市青年赛 A组"), ("场馆组织竞赛", "市青年赛 B组"),
            ("场内训练", "青少年培训班"), ("场内训练", "青少年培训班"), ("场内训练", "成人提高班"),
            ("社会人员运动", "散客 王先生等4人"), ("社会人员运动", "散客 2人"), ("社会人员运动", "散客 陈女士"),
            ("社会人员预定", "预定 18:00 李"), ("社会人员预定", "预定 19:30 张"),
            ("空闲", ""), ("空闲", ""), ("空闲", ""), ("空闲", ""), ("空闲", ""), ("空闲", ""),
        ]
        pool = ["空闲", "空闲", "空闲", "空闲", "场内训练", "场内训练",
                "社会人员运动", "社会人员运动", "社会人员预定", "场馆组织竞赛"]
        note_of = {"场内训练": "培训班", "社会人员运动": "散客", "社会人员预定": "预定", "场馆组织竞赛": "馆内赛", "空闲": ""}
        counts = {1: 16, 2: 12, 3: 10, 4: 8, 5: 10, 6: 8, 7: 14}
        for v in venues:
            vid = v["id"]
            cur.execute("SELECT COUNT(*) FROM court_unit WHERE venue_id=?", (vid,))
            if cur.fetchone()[0] > 0:
                continue
            if vid == HOME_VENUE_ID:
                for i, (st, note) in enumerate(home_layout, 1):
                    _insert("court_unit", {"venue_id": vid, "no": i, "status": st,
                                           "note": note, "updated_ts": time.time()})
            else:
                for i in range(1, counts.get(vid, 10) + 1):
                    st = pool[(vid * 3 + i * 2) % len(pool)]
                    _insert("court_unit", {"venue_id": vid, "no": i, "status": st,
                                           "note": note_of[st], "updated_ts": time.time()})
        # 4) 种子:竞赛报名数 + 报名开放时间(仅当为空/0)
        for cid, reg, opent in ((1, 8, "2026-07-01"), (2, 16, "2026-07-10"), (3, 32, "2026-07-05")):
            cur.execute("UPDATE competition SET registered=?, signup_open=? "
                        "WHERE id=? AND (registered IS NULL OR registered=0)", (reg, opent, cid))
        conn.commit()
        # 5) 种子:本馆教练(不足则补)
        cur.execute("SELECT COUNT(*) FROM coach WHERE venue_id=?", (HOME_VENUE_ID,))
        if cur.fetchone()[0] < 4:
            for nm, lv, sp, ph in (
                ("陈志远", "国家级", "男单 / 进攻体系", "138****2011"),
                ("林雅婷", "一级", "女双 / 网前封网", "139****3322"),
                ("王大鹏", "一级", "青少年基础 / 步法", "137****8890"),
                ("赵敏", "教练助理", "成人零基础", "135****4567"),
            ):
                cur.execute("SELECT 1 FROM coach WHERE name=?", (nm,))
                if not cur.fetchone():
                    _insert("coach", {"name": nm, "level": lv, "specialty": sp, "phone": ph,
                                      "status": "在职", "venue_id": HOME_VENUE_ID, "created_ts": time.time()})
        # 6) 种子:其余球馆各配 2 位教练
        pool_names = ["刘建国", "黄晓峰", "周敏", "吴国强", "徐丽", "孙浩", "马俊", "朱婷",
                      "胡伟", "郭静", "何磊", "高翔", "罗兰", "郑凯", "冯洁", "董波"]
        pool_sp = ["男单 / 进攻体系", "女双 / 网前", "青少年基础 / 步法", "双打战术", "杀球上网", "接杀防守"]
        pool_lv = ["国家级", "一级", "一级", "教练助理", "一级"]
        gi = 0
        for v in venues:
            vid = v["id"]
            if vid == HOME_VENUE_ID:
                continue
            cur.execute("SELECT COUNT(*) FROM coach WHERE venue_id=?", (vid,))
            for _ in range(max(0, 2 - cur.fetchone()[0])):
                nm, sp, lv = pool_names[gi % len(pool_names)], pool_sp[gi % len(pool_sp)], pool_lv[gi % len(pool_lv)]
                gi += 1
                cur.execute("SELECT 1 FROM coach WHERE name=?", (nm,))
                if cur.fetchone():
                    continue
                _insert("coach", {"name": nm, "level": lv, "specialty": sp, "phone": "13x****xxxx",
                                  "status": "在职", "venue_id": vid, "created_ts": time.time()})
        conn.commit()
    finally:
        conn.close()


def venues_overview() -> list[dict]:
    """服务端跨馆运营视图:每个球馆的教练 + 场地空闲/使用情况。"""
    out = []
    for v in _list("venue_court"):
        vid = v["id"]
        coaches = _list("coach", where="WHERE venue_id=?", params=(vid,))
        units = _list("court_unit", where="WHERE venue_id=?", params=(vid,))
        by_status: dict = {}
        for u in units:
            by_status[u["status"]] = by_status.get(u["status"], 0) + 1
        in_use = sum(1 for u in units if u["status"] in BUSY_STATES)
        out.append({
            "id": vid, "name": v["name"], "distance_km": v.get("distance_km"),
            "coach_count": len(coaches),
            "coaches": [{"name": c["name"], "level": c.get("level"),
                         "specialty": c.get("specialty"), "status": c.get("status")} for c in coaches],
            "court_total": len(units), "in_use": in_use, "free": len(units) - in_use,
            "by_status": by_status,
        })
    return out


def list_court_units(venue_id: int = HOME_VENUE_ID) -> list[dict]:
    return _list("court_unit", where="WHERE venue_id=?", params=(venue_id,), order="ORDER BY no")


def set_court_status(court_unit_id: int, status: str, note: str = "") -> Optional[dict]:
    _update("court_unit", court_unit_id, {"status": status, "note": note, "updated_ts": time.time()})
    return _get("court_unit", court_unit_id)


def court_summary(venue_id: int = HOME_VENUE_ID) -> dict:
    units = list_court_units(venue_id)
    by_status: dict = {}
    for u in units:
        by_status[u["status"]] = by_status.get(u["status"], 0) + 1
    in_use = sum(1 for u in units if u["status"] in BUSY_STATES)
    return {"total": len(units), "in_use": in_use, "free": len(units) - in_use,
            "by_status": by_status}


def completed_matches(limit: int = 30) -> list[dict]:
    """已结束对局记录(供记录查询)。"""
    rows = _list("game_match", where="WHERE status=?", params=("结束",), order="ORDER BY id DESC")
    return rows[:limit]


# ==================== 定场(C 端消费者预定) ====================
from .venue_schemas import BOOKING_SLOTS, BookingCreate  # noqa: E402


def init_booking() -> None:
    """建预定表(幂等)。列名用 book_date 避开 SQL Server 的 DATE 关键字。"""
    conn = _conn()
    try:
        cur = conn.cursor()
        if BACKEND == "mssql":
            cur.execute("IF OBJECT_ID('court_booking','U') IS NULL CREATE TABLE court_booking("
                        "id INT IDENTITY(1,1) PRIMARY KEY, venue_id INT, court_no INT, "
                        "book_date NVARCHAR(10), slot NVARCHAR(20), booker NVARCHAR(40), "
                        "phone NVARCHAR(20), status NVARCHAR(10), created_ts FLOAT)")
        else:
            cur.execute("CREATE TABLE IF NOT EXISTS court_booking("
                        "id INTEGER PRIMARY KEY AUTOINCREMENT, venue_id INTEGER, court_no INTEGER, "
                        "book_date TEXT, slot TEXT, booker TEXT, phone TEXT, status TEXT, created_ts REAL)")
        conn.commit()
    finally:
        conn.close()


def booking_config() -> dict:
    """定场页初始化数据:可选球馆列表 + 时段选项。"""
    venues = [{"id": v["id"], "name": v["name"], "distance_km": v.get("distance_km"),
               "price_per_hour": v.get("price_per_hour")} for v in _list("venue_court")]
    return {"venues": venues, "slots": BOOKING_SLOTS}


def venue_courts_for_booking(venue_id: int) -> list[dict]:
    """某馆的物理场地编号(供选场;附当前占用状态仅作参考)。"""
    return [{"no": u["no"], "status": u["status"]} for u in
            _list("court_unit", where="WHERE venue_id=?", params=(venue_id,), order="ORDER BY no")]


def list_bookings(venue_id: Optional[int] = None, date: Optional[str] = None,
                  booker: Optional[str] = None) -> list[dict]:
    """查预定:可按馆 / 日期 / 预定人过滤。"""
    conds, params = [], []
    if venue_id is not None:
        conds.append("venue_id=?"); params.append(venue_id)
    if date:
        conds.append("book_date=?"); params.append(date)
    if booker:
        conds.append("booker=?"); params.append(booker)
    where = ("WHERE " + " AND ".join(conds)) if conds else ""
    return _list("court_booking", where=where, params=tuple(params), order="ORDER BY id DESC")


def create_booking(bc: BookingCreate) -> dict:
    """下单:同馆同场同日同时段且未取消则拒绝(防重复占位)。"""
    clash = _list("court_booking",
                  where="WHERE venue_id=? AND court_no=? AND book_date=? AND slot=? AND status=?",
                  params=(bc.venue_id, bc.court_no, bc.date, bc.slot, "已预定"))
    if clash:
        return {"ok": False, "error": "该场地该时段已被预定", "conflict": clash[0]}
    bid = _insert("court_booking", {
        "venue_id": bc.venue_id, "court_no": bc.court_no, "book_date": bc.date,
        "slot": bc.slot, "booker": bc.booker, "phone": bc.phone,
        "status": "已预定", "created_ts": time.time()})
    return {"ok": True, "booking": _get("court_booking", bid)}


def cancel_booking(booking_id: int) -> Optional[dict]:
    _update("court_booking", booking_id, {"status": "已取消"})
    return _get("court_booking", booking_id)
