"""选购数据层：8 张细分品类表的建表 + 通用 CRUD（按 table key 参数化）。

复用 repo 的双后端 _conn（SQLite / SQL Server），占位符统一 "?"。
每个品类一张专属表（shop_racket / shop_shoe …），字段见 shopping_schemas。
"""
from __future__ import annotations

import time
from typing import Optional

from . import shopping_schemas as S
from .repo import BACKEND, _conn


def _has_column(cur, table: str, col: str) -> bool:
    if BACKEND == "mssql":
        cur.execute("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME=? AND COLUMN_NAME=?",
                    (table, col))
        return cur.fetchone() is not None
    cur.execute(f"PRAGMA table_info({table})")
    return any(r[1] == col for r in cur.fetchall())


def init_shop() -> None:
    """建全部品类表 + 幂等补列(给已存在的表补上后加的列,如 douyin_url)。"""
    conn = _conn()
    try:
        cur = conn.cursor()
        for key in S.TABLES:
            cur.execute(S.ddl(key, BACKEND))
            tn = S.table_name(key)
            for col, token in S.columns(key):
                if not _has_column(cur, tn, col):
                    kw = "" if BACKEND == "mssql" else "COLUMN "
                    cur.execute(f"ALTER TABLE {tn} ADD {kw}{col} {S._coltype(token, BACKEND)}")
        conn.commit()
    finally:
        conn.close()


def drop_all() -> None:
    """删全部品类表（重建库用）。"""
    conn = _conn()
    try:
        cur = conn.cursor()
        for key in S.TABLES:
            tn = S.table_name(key)
            if BACKEND == "mssql":
                cur.execute(f"IF OBJECT_ID('{tn}','U') IS NOT NULL DROP TABLE {tn}")
            else:
                cur.execute(f"DROP TABLE IF EXISTS {tn}")
        conn.commit()
    finally:
        conn.close()


def _dicts(cur) -> list[dict]:
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def _dict(cur) -> Optional[dict]:
    cols = [d[0] for d in cur.description]
    row = cur.fetchone()
    return dict(zip(cols, row)) if row else None


def _check(key: str) -> str:
    if key not in S.SPECIFIC:
        raise ValueError(f"未知品类: {key}")
    return S.table_name(key)


def list_items(key: str, series: Optional[str] = None, brand: Optional[str] = None,
               price_max: Optional[float] = None) -> list[dict]:
    tn = _check(key)
    where, params = [], []
    if series:
        where.append("series=?"); params.append(series)
    if brand:
        where.append("brand=?"); params.append(brand)
    if price_max is not None:
        where.append("price<=?"); params.append(price_max)
    clause = ("WHERE " + " AND ".join(where)) if where else ""
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT * FROM {tn} {clause} ORDER BY id DESC", tuple(params))
        return _dicts(cur)
    finally:
        conn.close()


def get_item(key: str, item_id: int) -> Optional[dict]:
    tn = _check(key)
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT * FROM {tn} WHERE id=?", (item_id,))
        return _dict(cur)
    finally:
        conn.close()


def _insert(key: str, data: dict) -> int:
    tn = _check(key)
    now = time.time()
    fields = S.writable_fields(key)
    payload = {f: data.get(f) for f in fields if f in data}
    payload["created_ts"] = now
    payload["updated_ts"] = now
    cols = ",".join(payload)
    ph = ",".join("?" for _ in payload)
    conn = _conn()
    try:
        cur = conn.cursor()
        if BACKEND == "mssql":
            cur.execute(f"INSERT INTO {tn}({cols}) OUTPUT INSERTED.id VALUES({ph})", tuple(payload.values()))
            new_id = int(cur.fetchone()[0])
        else:
            cur.execute(f"INSERT INTO {tn}({cols}) VALUES({ph})", tuple(payload.values()))
            new_id = int(cur.lastrowid)
        conn.commit()
        return new_id
    finally:
        conn.close()


def _update(key: str, item_id: int, data: dict) -> None:
    tn = _check(key)
    fields = [f for f in S.writable_fields(key) if f in data]
    if not fields:
        return
    sets = ",".join(f"{f}=?" for f in fields) + ",updated_ts=?"
    params = [data[f] for f in fields] + [time.time(), item_id]
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"UPDATE {tn} SET {sets} WHERE id=?", params)
        conn.commit()
    finally:
        conn.close()


def upsert_by_url(key: str, data: dict) -> int:
    """按 source_url 去重：存在则更新，否则插入。返回 id。"""
    tn = _check(key)
    url = data.get("source_url")
    existing = None
    if url:
        conn = _conn()
        try:
            cur = conn.cursor()
            cur.execute(f"SELECT id FROM {tn} WHERE source_url=?", (url,))
            row = cur.fetchone()
            existing = int(row[0]) if row else None
        finally:
            conn.close()
    if existing:
        _update(key, existing, data)
        return existing
    return _insert(key, data)


def bulk_upsert(items: list[dict]) -> int:
    """批量导入，每条须带 _table（品类 key）。返回写入条数。"""
    n = 0
    for it in items:
        key = it.get("_table")
        if not key:
            continue
        upsert_by_url(key, it)
        n += 1
    return n


def catalog() -> list[dict]:
    """各品类中文名 + 商品数（前端品类导航）。"""
    out = []
    conn = _conn()
    try:
        cur = conn.cursor()
        for key in S.TABLES:
            tn = S.table_name(key)
            try:
                cur.execute(f"SELECT COUNT(*) FROM {tn}")
                cnt = cur.fetchone()[0]
            except Exception:
                cnt = 0
            out.append({"key": key, "cn": S.TABLE_CN[key], "count": cnt})
    finally:
        conn.close()
    return out
