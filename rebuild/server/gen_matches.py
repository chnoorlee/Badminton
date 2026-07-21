"""生成大量对局(不同激烈度剧本)→ score_event + game_match,作 timeline 素材/卡片来源。

用法(conda base, rebuild/server 目录):
  $env:FEED_BACKEND='mssql'
  python gen_matches.py            # 默认 60 场
  python gen_matches.py 120        # 指定场数

剧本:blowout 一边倒 / close 焦灼 / deuce 局点鏖战 / comeback 逆转。
直接写库(不走结算,纯素材);随机取业余选手对战。
"""
import os
import random
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from app.venue_repo import _conn

TARGET, WIN_BY, CAP = 21, 2, 30
REASONS = ["out", "net", "winner", "miss", "error", "foul", "service_fault"]


def rally_seq(scenario: str):
    """生成一局 side 序列(每分谁得),到一方 21 且领先 2(或封顶 30)。"""
    a = b = 0
    seq = []
    while True:
        hi = max(a, b)
        if scenario == "blowout":
            p = 0.82                                    # 一边倒
        elif scenario == "comeback":
            p = 0.30 if a + b < 16 else 0.74            # b 先领先, a 后反超
        elif scenario == "deuce":
            p = (0.5 + (0.16 if a < b else -0.16)) if hi < 19 else 0.5   # 咬到 19+ 再 deuce 拉锯
        else:  # close 焦灼:落后方略优,领先频繁易主
            p = (0.5 + (0.14 if a < b else -0.14)) if abs(a - b) >= 1 else 0.5
        if random.random() < p:
            a += 1
            side = "a"
        else:
            b += 1
            side = "b"
        seq.append((side, a, b))
        hi, lo = max(a, b), min(a, b)
        if (hi >= TARGET and hi - lo >= WIN_BY) or hi >= CAP:
            break
    return seq, a, b


def main(n: int) -> None:
    conn = _conn()
    cur = conn.cursor()
    # 重新生成前清掉旧模拟数据(保持均衡分布,不累积)
    cur.execute("DELETE FROM score_event WHERE match_id IN (SELECT id FROM game_match WHERE referee='模拟')")
    cur.execute("DELETE FROM game_match WHERE referee='模拟'")
    conn.commit()
    cur.execute("SELECT name FROM player WHERE player_type='amateur'")
    names = [r[0] for r in cur.fetchall()] or ["选手A", "选手B"]
    scenarios = ["blowout", "close", "close", "deuce", "comeback"]
    now = time.time()

    for _ in range(n):
        sc = random.choice(scenarios)
        pa, pb = random.sample(names, 2)
        seq, fa, fb = rally_seq(sc)
        winner = "a" if fa > fb else "b"
        cur.execute(
            "INSERT INTO game_match(competition_id,court_id,referee,side_a,side_b,"
            "target_points,win_by,cap_points,best_of,score_a,score_b,games_a,games_b,"
            "current_game,status,winner,settled,created_ts) "
            "OUTPUT INSERTED.id VALUES(NULL,NULL,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            ("模拟", pa, pb, TARGET, WIN_BY, CAP, 1, fa, fb,
             1 if winner == "a" else 0, 1 if winner == "b" else 0, 1, "结束", winner, 0, now),
        )
        mid = int(cur.fetchone()[0])
        for i, (sd, sa, sb) in enumerate(seq):
            cur.execute(
                "INSERT INTO score_event(match_id,side,reason,score_a,score_b,ts) VALUES(?,?,?,?,?,?)",
                (mid, sd, random.choice(REASONS), sa, sb, now + i),
            )
    conn.commit()
    conn.close()
    print(f"生成 {n} 场模拟对局(含逐分 score_event),可用 /venue/matches/{{id}}/timeline 看时间线")


if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 60)
