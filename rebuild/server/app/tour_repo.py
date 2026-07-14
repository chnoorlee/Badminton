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
    ]
else:
    _DDL = [
        "CREATE TABLE IF NOT EXISTS tour_series("
        "id INTEGER PRIMARY KEY, name TEXT, url TEXT, updated_ts REAL)",
        "CREATE TABLE IF NOT EXISTS tour_event("
        "tid INTEGER PRIMARY KEY, series_id INTEGER, series_name TEXT, "
        "year INTEGER, name TEXT, url TEXT, champions TEXT, updated_ts REAL)",
    ]


def init_tour() -> None:
    conn = _conn()
    try:
        cur = conn.cursor()
        for s in _DDL:
            cur.execute(s)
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
        return {"series": ns, "events": ne}
    finally:
        conn.close()
