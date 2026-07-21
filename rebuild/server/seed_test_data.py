"""造测试数据:5 个球场 + 100 个业余用户,塞 SQL Server。

用法(conda base, rebuild/server 目录):
  $env:FEED_BACKEND='mssql'
  python seed_test_data.py

给 venue_court 补「附近球馆」卡需要的字段(距离/评分/时段/平均Rank)。
可重复跑(每次追加;球场按名去重)。
"""
import os
import random
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from app.venue_repo import _conn

VENUES = [
    {"name": "全民健身中心", "price": 40, "distance": 1.2, "rating": 4.8, "open": "19:00-21:00 空场", "tags": "室内,专业地胶", "avg": 1305},
    {"name": "风行体育馆",   "price": 55, "distance": 3.5, "rating": 4.5, "open": "18:00-20:00 空场", "tags": "高手局",       "avg": 1420},
    {"name": "羽顺羽毛球馆", "price": 35, "distance": 2.8, "rating": 4.3, "open": "20:00-22:00 空场", "tags": "休闲放松",     "avg": 1180},
    {"name": "星跃羽球馆",   "price": 25, "distance": 0.8, "rating": 4.6, "open": "今晚有空场",       "tags": "性价比之王",   "avg": 1250},
    {"name": "奥体中心",     "price": 60, "distance": 4.2, "rating": 4.9, "open": "预约制",           "tags": "专业赛事场地", "avg": 1500},
]

SUR = "王李张刘陈杨黄赵周吴徐孙马朱胡林郭何高罗郑梁谢宋唐许"
G_M = "伟强磊军洋勇杰涛明超刚辉鹏华建峰龙飞宇浩晨睿鑫斌"
G_F = "艳娟霞英华慧敏静丽娜秀云芳燕玲桂兰凤洁琳婷雪倩"
STYLES = ["进攻", "进攻", "防守", "全面", "全面"]


def main() -> None:
    conn = _conn()
    cur = conn.cursor()
    for col, typ in [("distance_km", "FLOAT"), ("rating", "FLOAT"),
                     ("open_slot", "NVARCHAR(64)"), ("avg_rank", "INT")]:
        cur.execute(f"IF COL_LENGTH('venue_court','{col}') IS NULL ALTER TABLE venue_court ADD {col} {typ}")
    conn.commit()
    now = time.time()

    # 重造前清掉旧业余选手 + Elo 历史(Elo 范围/初始已改,旧数据不兼容)
    cur.execute("DELETE FROM elo_history")
    cur.execute("DELETE FROM player WHERE player_type='amateur'")
    conn.commit()

    for v in VENUES:
        cur.execute("SELECT COUNT(*) FROM venue_court WHERE name=?", (v["name"],))
        if cur.fetchone()[0]:
            continue
        cur.execute(
            "INSERT INTO venue_court(name,status,price_per_hour,tags,distance_km,rating,open_slot,avg_rank,created_ts)"
            " VALUES(?,?,?,?,?,?,?,?,?)",
            (v["name"], "空闲", v["price"], v["tags"], v["distance"], v["rating"], v["open"], v["avg"], now),
        )

    for _ in range(100):
        female = random.random() < 0.42
        pool = G_F if female else G_M
        name = random.choice(SUR) + random.choice(pool) + (random.choice(pool) if random.random() < 0.55 else "")
        elo = max(100, min(9800, int(random.gauss(2200, 1800))))  # 范围 100~10000,拉开区分度
        mc = random.randint(3, 90)
        wc = random.randint(mc // 3, mc)
        cur.execute(
            "INSERT INTO player(name,player_type,elo,match_count,win_count,play_style,"
            "bwf_id,bwf_rank,bwf_points,bwf_category,country,created_ts,updated_ts)"
            " VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (name, "amateur", elo, mc, wc, random.choice(STYLES), "", None, None, "", "", now, now),
        )
    conn.commit()

    cur.execute("SELECT COUNT(*) FROM player WHERE player_type='amateur'")
    pc = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM venue_court")
    vc = cur.fetchone()[0]
    conn.close()
    print(f"完成:业余用户共 {pc} 人 · 球场共 {vc} 个")


if __name__ == "__main__":
    main()
