"""赛事数据层：中羽在线赛事目录（系列 + 历届赛事）。

两张表：
  tour_series  赛事系列（世锦赛/全英/中国公开赛…）
  tour_event   历届具体赛事（2024 全英公开赛…），挂在系列下
复用 repo 的双后端 _conn。
"""
from __future__ import annotations

import time
from typing import Optional

from .repo import BACKEND, _conn

if BACKEND == "mssql":
    _DDL = [
        "IF OBJECT_ID('tour_series','U') IS NULL CREATE TABLE tour_series("
        "id INT PRIMARY KEY, name NVARCHAR(120), url NVARCHAR(300), updated_ts FLOAT)",
        "IF OBJECT_ID('tour_event','U') IS NULL CREATE TABLE tour_event("
        "tid INT PRIMARY KEY, series_id INT, series_name NVARCHAR(120), "
        "year INT, name NVARCHAR(200), url NVARCHAR(300), champions NVARCHAR(MAX), updated_ts FLOAT)",
        # 名单/种子(逐项目)
        "IF OBJECT_ID('tour_entry','U') IS NULL CREATE TABLE tour_entry("
        "id INT IDENTITY(1,1) PRIMARY KEY, tid INT, type INT, project NVARCHAR(20), "
        "player NVARCHAR(120), seed NVARCHAR(20), updated_ts FLOAT)",
        # 对阵(逐日)
        "IF OBJECT_ID('tour_match','U') IS NULL CREATE TABLE tour_match("
        "id INT IDENTITY(1,1) PRIMARY KEY, tid INT, match_date NVARCHAR(10), court NVARCHAR(30), "
        "project NVARCHAR(20), round NVARCHAR(20), match_time NVARCHAR(10), "
        "player_a NVARCHAR(120), seed_a NVARCHAR(20), player_b NVARCHAR(120), seed_b NVARCHAR(20), "
        "games_a INT, games_b INT, sets NVARCHAR(80), duration NVARCHAR(10), "
        "raw NVARCHAR(400), updated_ts FLOAT)",
    ]
    # tour_event 详情补列
    _EVENT_COLS = [("level", "NVARCHAR(60)"), ("location", "NVARCHAR(120)"),
                   ("date_start", "NVARCHAR(10)"), ("date_end", "NVARCHAR(10)")]
else:
    _DDL = [
        "CREATE TABLE IF NOT EXISTS tour_series("
        "id INTEGER PRIMARY KEY, name TEXT, url TEXT, updated_ts REAL)",
        "CREATE TABLE IF NOT EXISTS tour_event("
        "tid INTEGER PRIMARY KEY, series_id INTEGER, series_name TEXT, "
        "year INTEGER, name TEXT, url TEXT, champions TEXT, updated_ts REAL)",
        "CREATE TABLE IF NOT EXISTS tour_entry("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, tid INTEGER, type INTEGER, project TEXT, "
        "player TEXT, seed TEXT, updated_ts REAL)",
        "CREATE TABLE IF NOT EXISTS tour_match("
        "id INTEGER PRIMARY KEY AUTOINCREMENT, tid INTEGER, match_date TEXT, court TEXT, "
        "project TEXT, round TEXT, match_time TEXT, "
        "player_a TEXT, seed_a TEXT, player_b TEXT, seed_b TEXT, "
        "games_a INTEGER, games_b INTEGER, sets TEXT, duration TEXT, raw TEXT, updated_ts REAL)",
    ]
    _EVENT_COLS = [("level", "TEXT"), ("location", "TEXT"),
                   ("date_start", "TEXT"), ("date_end", "TEXT")]


def _has_column(cur, table: str, col: str) -> bool:
    if BACKEND == "mssql":
        cur.execute("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME=? AND COLUMN_NAME=?",
                    (table, col))
        return cur.fetchone() is not None
    cur.execute(f"PRAGMA table_info({table})")
    return any(r[1] == col for r in cur.fetchall())


def init_tour() -> None:
    conn = _conn()
    try:
        cur = conn.cursor()
        for s in _DDL:
            cur.execute(s)
        # tour_event 幂等补详情列(级别/地点/起止日期)
        for col, typ in _EVENT_COLS:
            if not _has_column(cur, "tour_event", col):
                kw = "" if BACKEND == "mssql" else "COLUMN "
                cur.execute(f"ALTER TABLE tour_event ADD {kw}{col} {typ}")
        conn.commit()
    finally:
        conn.close()


def _dicts(cur):
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, r)) for r in cur.fetchall()]


def _upsert(table: str, key: str, key_val, data: dict) -> None:
    data = {**data, "updated_ts": time.time()}
    conn = _conn()
    try:
        cur = conn.cursor()
        sets = ",".join(f"{k}=?" for k in data)
        cur.execute(f"UPDATE {table} SET {sets} WHERE {key}=?", (*data.values(), key_val))
        if cur.rowcount == 0:
            cols = [key] + list(data)
            ph = ",".join("?" for _ in cols)
            cur.execute(f"INSERT INTO {table}({','.join(cols)}) VALUES({ph})", (key_val, *data.values()))
        conn.commit()
    finally:
        conn.close()


def upsert_series(sid: int, name: str, url: str) -> None:
    _upsert("tour_series", "id", sid, {"name": name, "url": url})


def upsert_event(tid: int, series_id: int, series_name: str, year: Optional[int],
                 name: str, url: str, champions: str = "") -> None:
    _upsert("tour_event", "tid", tid,
            {"series_id": series_id, "series_name": series_name, "year": year,
             "name": name, "url": url, "champions": champions})


def list_series() -> list[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM tour_series ORDER BY id")
        return _dicts(cur)
    finally:
        conn.close()


def list_events(series_id: Optional[int] = None) -> list[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        if series_id:
            cur.execute("SELECT * FROM tour_event WHERE series_id=? ORDER BY year DESC", (series_id,))
        else:
            cur.execute("SELECT * FROM tour_event ORDER BY year DESC, series_id")
        return _dicts(cur)
    finally:
        conn.close()


def counts() -> dict:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT COUNT(*) FROM tour_series"); ns = cur.fetchone()[0]
        cur.execute("SELECT COUNT(*) FROM tour_event"); ne = cur.fetchone()[0]
        cur.execute("SELECT COUNT(*) FROM tour_entry"); nen = cur.fetchone()[0]
        cur.execute("SELECT COUNT(*) FROM tour_match"); nm = cur.fetchone()[0]
        return {"series": ns, "events": ne, "entries": nen, "matches": nm}
    finally:
        conn.close()


# ---------- 单届详情:级别/地点/起止 + 冠军 ----------
def enrich_event(tid: int, **fields) -> None:
    """补 tour_event 的详情字段(level/location/date_start/date_end/champions,只更非空)。"""
    data = {k: v for k, v in fields.items() if v not in (None, "")}
    if data:
        _upsert("tour_event", "tid", tid, data)


# ---------- 名单/种子(逐项目):replace 语义,便于重爬 ----------
def replace_entries(tid: int, type_: int, project: str, entries: list[dict]) -> int:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM tour_entry WHERE tid=? AND type=?", (tid, type_))
        n = 0
        for e in entries:
            cur.execute(
                "INSERT INTO tour_entry(tid,type,project,player,seed,updated_ts) VALUES(?,?,?,?,?,?)",
                (tid, type_, project, e.get("player"), e.get("seed"), time.time()))
            n += 1
        conn.commit()
        return n
    finally:
        conn.close()


def list_entries(tid: int, type_: Optional[int] = None) -> list[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        if type_ is not None:
            cur.execute("SELECT * FROM tour_entry WHERE tid=? AND type=? ORDER BY id", (tid, type_))
        else:
            cur.execute("SELECT * FROM tour_entry WHERE tid=? ORDER BY type,id", (tid,))
        return _dicts(cur)
    finally:
        conn.close()


# ---------- 对阵(逐日):replace 语义 ----------
def replace_matches(tid: int, date: str, matches: list[dict]) -> int:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM tour_match WHERE tid=? AND match_date=?", (tid, date))
        n = 0
        for m in matches:
            cur.execute(
                "INSERT INTO tour_match(tid,match_date,court,project,round,match_time,"
                "player_a,seed_a,player_b,seed_b,games_a,games_b,sets,duration,raw,updated_ts) "
                "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (tid, date, m.get("court"), m.get("project"), m.get("round"), m.get("match_time"),
                 m.get("player_a"), m.get("seed_a"), m.get("player_b"), m.get("seed_b"),
                 m.get("games_a"), m.get("games_b"), m.get("sets"), m.get("duration"),
                 m.get("raw"), time.time()))
            n += 1
        conn.commit()
        return n
    finally:
        conn.close()


def list_matches(tid: int, date: Optional[str] = None) -> list[dict]:
    conn = _conn()
    try:
        cur = conn.cursor()
        if date:
            cur.execute("SELECT * FROM tour_match WHERE tid=? AND match_date=? ORDER BY id", (tid, date))
        else:
            cur.execute("SELECT * FROM tour_match WHERE tid=? ORDER BY match_date,id", (tid,))
        return _dicts(cur)
    finally:
        conn.close()


def match_dates(tid: int) -> list[str]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT DISTINCT match_date FROM tour_match WHERE tid=? ORDER BY match_date", (tid,))
        return [r[0] for r in cur.fetchall()]
    finally:
        conn.close()


def event_detail(tid: int) -> dict:
    """单届:event 行 + 有对阵的日期 + 名单/对阵计数。"""
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM tour_event WHERE tid=?", (tid,))
        ev = _dicts(cur)
        ev = ev[0] if ev else None
    finally:
        conn.close()
    return {"event": ev, "dates": match_dates(tid),
            "entries": len(list_entries(tid)), "matches": len(list_matches(tid))}
