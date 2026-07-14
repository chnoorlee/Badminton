"""数据持久化层（双后端）。

后端由环境变量 FEED_BACKEND 选择：
  sqlite (默认)  零配置，文件 server/data/feed.db
  mssql          SQL Server(SSMS)，pyodbc + Windows 认证(Trusted_Connection)
                 连接由 MSSQL_SERVER(默认 localhost) / MSSQL_DB(默认 badminton) 配置

三张表：feedback(埋点流水) / user_pref(用户×卡类型偏好) / content_bias(内容域偏置 a)。
upsert 统一用 "先 UPDATE，rowcount=0 再 INSERT"，避开 SQLite(ON CONFLICT)/MSSQL(MERGE) 方言差异。
"""
from __future__ import annotations

import os
import time

from . import scoring
from .schemas import FeedbackEvent

BACKEND = os.getenv("FEED_BACKEND", "sqlite").lower()

if BACKEND == "mssql":
    import pyodbc

    _SERVER = os.getenv("MSSQL_SERVER", "localhost")
    _DB = os.getenv("MSSQL_DB", "badminton")
    _DRIVER = os.getenv("MSSQL_DRIVER", "ODBC Driver 18 for SQL Server")

    def _conn():
        return pyodbc.connect(
            f"DRIVER={{{_DRIVER}}};SERVER={_SERVER};DATABASE={_DB};"
            "Trusted_Connection=yes;TrustServerCertificate=yes"
        )

    _DDL = [
        "IF OBJECT_ID('feedback','U') IS NULL CREATE TABLE feedback("
        "id INT IDENTITY(1,1) PRIMARY KEY,user_id NVARCHAR(64),card_id NVARCHAR(64),"
        "card_type NVARCHAR(32),action NVARCHAR(32),dwell_ms INT,consumption FLOAT,ts FLOAT)",
        "IF OBJECT_ID('user_pref','U') IS NULL CREATE TABLE user_pref("
        "user_id NVARCHAR(64),card_type NVARCHAR(32),pref FLOAT,updated_ts FLOAT,"
        "CONSTRAINT PK_user_pref PRIMARY KEY(user_id,card_type))",
        "IF OBJECT_ID('content_bias','U') IS NULL CREATE TABLE content_bias("
        "user_id NVARCHAR(64) PRIMARY KEY,a FLOAT,updated_ts FLOAT)",
    ]
else:
    import sqlite3

    _DB_PATH = os.getenv(
        "FEED_DB", os.path.join(os.path.dirname(__file__), "..", "data", "feed.db")
    )

    def _conn():
        os.makedirs(os.path.dirname(_DB_PATH), exist_ok=True)
        return sqlite3.connect(_DB_PATH)

    _DDL = [
        "CREATE TABLE IF NOT EXISTS feedback("
        "id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT,card_id TEXT,card_type TEXT,"
        "action TEXT,dwell_ms INTEGER,consumption REAL,ts REAL)",
        "CREATE TABLE IF NOT EXISTS user_pref("
        "user_id TEXT,card_type TEXT,pref REAL,updated_ts REAL,"
        "PRIMARY KEY(user_id,card_type))",
        "CREATE TABLE IF NOT EXISTS content_bias("
        "user_id TEXT PRIMARY KEY,a REAL,updated_ts REAL)",
    ]


def init_db() -> None:
    conn = _conn()
    try:
        cur = conn.cursor()
        for stmt in _DDL:
            cur.execute(stmt)
        conn.commit()
    finally:
        conn.close()


def get_pref(user_id: str) -> dict[str, float]:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT card_type,pref FROM user_pref WHERE user_id=?", (user_id,))
        return {row[0]: row[1] for row in cur.fetchall()}
    finally:
        conn.close()


def get_bias(user_id: str) -> float:
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT a FROM content_bias WHERE user_id=?", (user_id,))
        row = cur.fetchone()
        return row[0] if row else scoring.A_COLD
    finally:
        conn.close()


def _upsert(cur, table: str, keys: dict, vals: dict) -> None:
    """先 UPDATE，无行受影响再 INSERT（跨后端通用 upsert）。"""
    set_clause = ",".join(f"{k}=?" for k in vals)
    where_clause = " AND ".join(f"{k}=?" for k in keys)
    cur.execute(
        f"UPDATE {table} SET {set_clause} WHERE {where_clause}",
        (*vals.values(), *keys.values()),
    )
    if cur.rowcount == 0:
        cols = list(keys) + list(vals)
        ph = ",".join("?" for _ in cols)
        cur.execute(
            f"INSERT INTO {table}({','.join(cols)}) VALUES({ph})",
            (*keys.values(), *vals.values()),
        )


def apply_feedback(ev: FeedbackEvent) -> dict:
    """一条反馈落库 + 增量更新 pref 与 content_bias。返回更新后画像。"""
    eng = scoring.engagement(ev.action, ev.consumption or 0.0, ev.dwellMs or 0)
    now = time.time()
    ctype = ev.cardType.value if hasattr(ev.cardType, "value") else str(ev.cardType)
    uid = ev.userId or "anon"

    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO feedback(user_id,card_id,card_type,action,dwell_ms,consumption,ts)"
            " VALUES(?,?,?,?,?,?,?)",
            (uid, ev.cardId, ctype, ev.action, ev.dwellMs or 0, ev.consumption or 0.0, now),
        )
        # ② pref[type] EMA
        cur.execute(
            "SELECT pref FROM user_pref WHERE user_id=? AND card_type=?", (uid, ctype)
        )
        row = cur.fetchone()
        new_pref = scoring.update_pref(row[0] if row else 0.5, eng)
        _upsert(cur, "user_pref", {"user_id": uid, "card_type": ctype},
                {"pref": new_pref, "updated_ts": now})
        # ① content_bias a
        cur.execute("SELECT a FROM content_bias WHERE user_id=?", (uid,))
        brow = cur.fetchone()
        new_a = scoring.update_bias(brow[0] if brow else scoring.A_COLD, eng)
        _upsert(cur, "content_bias", {"user_id": uid},
                {"a": new_a, "updated_ts": now})
        conn.commit()
    finally:
        conn.close()

    return {"engagement": round(eng, 3), "pref_type": ctype,
            "pref": round(new_pref, 3), "content_bias": round(new_a, 3)}
