"""把业余用户随机分到球馆 + 挑几个 pro 进驻(显示"哪个 pro 在场")。

给 player 加 venue_id。业余全部随机分到 5 个新球馆(distance_km 非空);
pro 挑约每馆 2 个进驻。可重复跑(重新随机分)。

用法(conda base, rebuild/server): $env:FEED_BACKEND='mssql'; python assign_players.py
"""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from app.venue_repo import _conn


def main() -> None:
    conn = _conn()
    cur = conn.cursor()
    cur.execute("IF COL_LENGTH('player','venue_id') IS NULL ALTER TABLE player ADD venue_id INT")
    conn.commit()

    cur.execute("SELECT id, name FROM venue_court WHERE distance_km IS NOT NULL ORDER BY id")
    courts = cur.fetchall()
    court_ids = [c[0] for c in courts]
    if not court_ids:
        print("没有带完整字段的球馆,先跑 seed_test_data.py")
        return

    # 按水平分档:低 Elo → 入门馆,高 Elo → 高端馆(每馆水平段集中,区间才有意义)
    import math
    name_to_id = {name: cid for cid, name in courts}
    tier_order = ["星跃羽球馆", "羽顺羽毛球馆", "全民健身中心", "风行体育馆", "奥体中心"]  # 低→高档
    tier_ids = [name_to_id[n] for n in tier_order if n in name_to_id] or court_ids
    cur.execute("SELECT id FROM player WHERE player_type='amateur' ORDER BY elo")
    sorted_ids = [r[0] for r in cur.fetchall()]
    per = math.ceil(len(sorted_ids) / len(tier_ids))
    for i, pid in enumerate(sorted_ids):
        tier = min(i // per, len(tier_ids) - 1)
        if random.random() < 0.12:  # 少量跨档,自然些
            tier = max(0, min(len(tier_ids) - 1, tier + random.choice([-1, 1])))
        cur.execute("UPDATE player SET venue_id=? WHERE id=?", (tier_ids[tier], pid))

    # 先清 pro 的 venue_id,再挑约每馆 2 个进驻
    cur.execute("UPDATE player SET venue_id=NULL WHERE player_type='pro'")
    cur.execute("SELECT id FROM player WHERE player_type='pro'")
    pro_ids = [r[0] for r in cur.fetchall()]
    chosen = random.sample(pro_ids, min(len(pro_ids), len(court_ids) * 2))
    for i, pid in enumerate(chosen):
        cur.execute("UPDATE player SET venue_id=? WHERE id=?", (court_ids[i % len(court_ids)], pid))
    conn.commit()

    print(f"业余 {len(sorted_ids)} 人按水平分到 {len(court_ids)} 个球馆;{len(chosen)} 个 pro 进驻")
    for cid, cname in courts:
        cur.execute("SELECT MIN(elo), MAX(elo), AVG(CAST(elo AS FLOAT)), COUNT(*) "
                    "FROM player WHERE venue_id=? AND player_type='amateur'", (cid,))
        mn, mx, avg, cnt = cur.fetchone()
        cur.execute("SELECT name FROM player WHERE venue_id=? AND player_type='pro'", (cid,))
        pros = [r[0] for r in cur.fetchall()]
        avg = round(avg) if avg else "-"
        print(f"  {cname}: {cnt}人 Elo[{mn}~{mx}] 均{avg} | pro在场: {', '.join(pros) if pros else '无'}")
    conn.close()


if __name__ == "__main__":
    main()
