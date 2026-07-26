"""精简数据连接层（SQLite 专用）—— 中羽赛事爬虫自包含包。

原项目 repo.py 支持 sqlite / mssql 双后端并牵连打分/埋点模块；本包只做爬取入库，
故裁剪为纯 SQLite：仅暴露 tour_repo 需要的 BACKEND 与 _conn。

数据库文件默认 <包目录>/data/feed.db，可用环境变量 FEED_DB 覆盖为任意路径。
"""
from __future__ import annotations

import os
import sqlite3

# 固定 sqlite（tour_repo 会据此选 DDL 分支与 "?" 占位符）
BACKEND = "sqlite"

_DB_PATH = os.getenv(
    "FEED_DB", os.path.join(os.path.dirname(__file__), "..", "data", "feed.db")
)


def _conn():
    os.makedirs(os.path.dirname(os.path.abspath(_DB_PATH)), exist_ok=True)
    # timeout=30：与长跑爬虫并发读时自动等锁重试，避免 "database is locked"
    return sqlite3.connect(_DB_PATH, timeout=30)
