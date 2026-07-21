"""选购品类注册表：8 张细分品类表，一处定义 → 自动建表 + 通用 CRUD。

设计：不用一张宽 product 表（球拍/球鞋属性完全不同），而是每个细分品类
一张专属表，各有有意义的字段；签名系列（林丹/李宗伟/安赛龙）按真实品类
归表，用 series 字段标注。

表名统一 shop_<key>，与库内已有表（player/coach…）隔离。
"""
from __future__ import annotations

# 通用列（每张品类表都有）；(列名, 类型 token)
COMMON = [
    ("name", "str"), ("brand", "str"), ("series", "str"),
    ("price", "float"), ("orig_price", "float"),
    ("image_url", "str"), ("source", "str"), ("source_url", "str"),
    ("douyin_url", "str"),   # 抖音 App 内店铺/商品跳转链接(每商品一条,预留待接入填充)
    ("shop_name", "str"), ("sales", "int"), ("rating", "float"),
    ("spec_json", "text"), ("in_stock", "int"),
    ("created_ts", "float"), ("updated_ts", "float"),
]

# 各品类专属列
SPECIFIC = {
    "racket":    [("play_style", "str"), ("balance", "str"), ("flex", "str"),
                  ("weight_class", "str"), ("grip_size", "str"),
                  ("tension_low", "int"), ("tension_high", "int"),
                  ("material", "str"), ("level", "str")],
    "shoe":      [("size_range", "str"), ("midsole", "str"), ("outsole", "str"),
                  ("wide", "str"), ("court_type", "str"), ("weight_g", "str"), ("level", "str")],
    "string":    [("gauge", "str"), ("material", "str"), ("feature", "str"), ("tension_max", "str")],
    "shuttle":   [("feather", "str"), ("speed", "str"), ("grade", "str"), ("level", "str")],
    "bag":       [("bag_type", "str"), ("capacity", "str"), ("dimensions", "str")],
    "apparel":   [("gender", "str"), ("sizes", "str"), ("fabric", "str"), ("apparel_type", "str")],
    "accessory": [("acc_type", "str"), ("material", "str")],
    "equipment": [("equip_type", "str"), ("dimensions", "str")],
}

# 表 key ↔ 中文名（前端品类导航 / 卡片标签）
TABLE_CN = {
    "racket": "羽毛球拍", "shoe": "羽毛球鞋", "string": "羽毛球线", "shuttle": "羽毛球",
    "bag": "球包", "apparel": "球服", "accessory": "配件", "equipment": "设备",
}

TABLES = list(SPECIFIC.keys())


def table_name(key: str) -> str:
    return f"shop_{key}"


def columns(key: str) -> list[tuple[str, str]]:
    """该品类表的全部列（通用 + 专属）。"""
    return COMMON + SPECIFIC[key]


def writable_fields(key: str) -> list[str]:
    """可写字段（排除自增 id 与时间戳，时间戳由 repo 维护）。"""
    return [c for c, _ in columns(key) if c not in ("created_ts", "updated_ts")]


def _coltype(token: str, backend: str) -> str:
    if backend == "mssql":
        return {"str": "NVARCHAR(300)", "text": "NVARCHAR(MAX)", "int": "INT", "float": "FLOAT"}[token]
    return {"str": "TEXT", "text": "TEXT", "int": "INTEGER", "float": "REAL"}[token]


def ddl(key: str, backend: str) -> str:
    tn = table_name(key)
    cols = ", ".join(f"{c} {_coltype(t, backend)}" for c, t in columns(key))
    if backend == "mssql":
        pk = "id INT IDENTITY(1,1) PRIMARY KEY"
        return f"IF OBJECT_ID('{tn}','U') IS NULL CREATE TABLE {tn}({pk}, {cols})"
    pk = "id INTEGER PRIMARY KEY AUTOINCREMENT"
    return f"CREATE TABLE IF NOT EXISTS {tn}({pk}, {cols})"
