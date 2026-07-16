"""教学数据层:coaching_video 表(建表 + 分类查询 + 灌入接口)。

复用 repo 的双后端 _conn(SQLite / SQL Server)。
数据接入前表可为空;接入时分类器把已分类视频经 import_videos 灌入(按 source_url 去重)。
为便于演示,init 时若表空则种入几条 sample 分类视频(source='sample')。
"""
from __future__ import annotations

import time
from typing import Optional

from . import coaching_schemas as C
from .repo import BACKEND, _conn

_TABLE = "coaching_video"


def _dicts(cur) -> list[dict]:
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, row)) for row in cur.fetchall()]


def init_coaching() -> None:
    """建表(幂等)+ 表空时种入 sample 分类视频。"""
    conn = _conn()
    try:
        cur = conn.cursor()
        if BACKEND == "mssql":
            cur.execute(
                f"IF OBJECT_ID('{_TABLE}','U') IS NULL CREATE TABLE {_TABLE}("
                "id INT IDENTITY(1,1) PRIMARY KEY, title NVARCHAR(200), category NVARCHAR(20), "
                "level NVARCHAR(10), coach NVARCHAR(60), cover_url NVARCHAR(500), "
                "video_url NVARCHAR(500), duration_s INT, source NVARCHAR(40), "
                "source_url NVARCHAR(500), tags NVARCHAR(300), created_ts FLOAT)")
        else:
            cur.execute(
                f"CREATE TABLE IF NOT EXISTS {_TABLE}("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, category TEXT, "
                "level TEXT, coach TEXT, cover_url TEXT, video_url TEXT, duration_s INTEGER, "
                "source TEXT, source_url TEXT, tags TEXT, created_ts REAL)")
        conn.commit()
        cur.execute(f"SELECT COUNT(*) FROM {_TABLE}")
        if cur.fetchone()[0] == 0:
            for v in _SAMPLE:
                _insert(v)
    finally:
        conn.close()


def _insert(data: dict) -> int:
    fields = ["title", "category", "level", "coach", "cover_url", "video_url",
              "duration_s", "source", "source_url", "tags"]
    payload = {f: data.get(f) for f in fields}
    payload["created_ts"] = time.time()
    cols = ",".join(payload)
    ph = ",".join("?" for _ in payload)
    conn = _conn()
    try:
        cur = conn.cursor()
        if BACKEND == "mssql":
            cur.execute(f"INSERT INTO {_TABLE}({cols}) OUTPUT INSERTED.id VALUES({ph})", tuple(payload.values()))
            new_id = int(cur.fetchone()[0])
        else:
            cur.execute(f"INSERT INTO {_TABLE}({cols}) VALUES({ph})", tuple(payload.values()))
            new_id = int(cur.lastrowid)
        conn.commit()
        return new_id
    finally:
        conn.close()


def taxonomy() -> dict:
    """分类 + 难度 + 各分类现有视频数(前端筛选 tab)。"""
    counts: dict = {}
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT category, COUNT(*) FROM {_TABLE} GROUP BY category")
        for cat, n in cur.fetchall():
            counts[cat] = n
    finally:
        conn.close()
    return {"categories": C.CATEGORIES, "levels": C.LEVELS, "counts": counts}


def list_videos(category: Optional[str] = None, level: Optional[str] = None) -> list[dict]:
    where, params = [], []
    if category:
        where.append("category=?"); params.append(category)
    if level:
        where.append("level=?"); params.append(level)
    clause = ("WHERE " + " AND ".join(where)) if where else ""
    conn = _conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT * FROM {_TABLE} {clause} ORDER BY id DESC", tuple(params))
        return _dicts(cur)
    finally:
        conn.close()


def import_videos(items: list[dict]) -> int:
    """灌入接口(预留):分类完的教学视频批量入库,按 source_url 去重。返回写入条数。"""
    n = 0
    conn = _conn()
    try:
        cur = conn.cursor()
        for it in items:
            url = it.get("source_url")
            exists = False
            if url:
                cur.execute(f"SELECT 1 FROM {_TABLE} WHERE source_url=?", (url,))
                exists = cur.fetchone() is not None
            if not exists:
                _insert(it)
                n += 1
    finally:
        conn.close()
    return n


# 演示用样例(分类已打标;真实数据接入后可清空)。视频用公开 sample。
_SAMPLE = [
    {"title": "正手高远球发力要领", "category": "后场高远", "level": "初级", "coach": "示例教练",
     "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
     "duration_s": 15, "source": "sample", "source_url": "sample://1", "tags": "高远球,发力,手腕"},
    {"title": "网前搓球旋转控制", "category": "网前技术", "level": "中级", "coach": "示例教练",
     "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
     "duration_s": 15, "source": "sample", "source_url": "sample://2", "tags": "搓球,网前,旋转"},
    {"title": "后场跳杀步法与转体", "category": "杀球", "level": "高级", "coach": "示例教练",
     "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
     "duration_s": 15, "source": "sample", "source_url": "sample://3", "tags": "跳杀,步法,转体"},
]
