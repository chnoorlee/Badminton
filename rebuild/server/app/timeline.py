"""从裁判计分的 score_event 重建对局 Timeline + 激烈度特征。

Timeline = 每回合(每分)的比分演变序列 + 衍生特征
(连得 run / deuce / 领先交替 lead_changes / 逆转 comeback / 分差 gap)。
用于:① 激烈度评价(规则版 rule_intensity + 后续 LLM Agent) ② 卡片素材来源。
"""
from __future__ import annotations

from .venue_repo import _get, _list


def build_timeline(match_id: int) -> dict | None:
    m = _get("game_match", match_id)
    if not m:
        return None
    events = _list("score_event", order="ORDER BY id", where="WHERE match_id=?", params=(match_id,))
    rallies = []
    run_side, run_len, max_run = None, 0, 0
    prev_lead, lead_changes = None, 0
    max_gap, comeback = 0, 0
    for i, e in enumerate(events):
        sd, sa, sb = e["side"], e["score_a"], e["score_b"]
        run_len = run_len + 1 if sd == run_side else 1
        run_side = sd
        max_run = max(max_run, run_len)
        gap = abs(sa - sb)
        max_gap = max(max_gap, gap)
        lead = "a" if sa > sb else ("b" if sb > sa else None)
        if lead and prev_lead and lead != prev_lead:
            lead_changes += 1
        if lead:
            prev_lead = lead
        if m["winner"]:  # 胜方曾落后多少 = 逆转幅度
            deficit = (sb - sa) if m["winner"] == "a" else (sa - sb)
            comeback = max(comeback, deficit)
        rallies.append({"seq": i + 1, "side": sd, "reason": e["reason"],
                        "score_a": sa, "score_b": sb, "run": run_len, "gap": gap})

    target = m["target_points"]
    deuce = any(min(r["score_a"], r["score_b"]) >= target - 1 for r in rallies)
    features = {
        "total_rallies": len(rallies), "max_run": max_run, "lead_changes": lead_changes,
        "deuce": deuce, "max_gap": max_gap, "comeback": max(0, comeback),
        "final": f"{m['score_a']}:{m['score_b']}", "winner": m["winner"],
    }
    return {
        "match_id": match_id, "side_a": m["side_a"], "side_b": m["side_b"],
        "target_points": target, "rallies": rallies, "features": features,
        "intensity": round(rule_intensity(features, target), 2),
    }


def rule_intensity(f: dict, target: int) -> float:
    """规则版激烈度 0~1(LLM Agent 版后续叠加/替换)。"""
    s = 0.0
    s += min(f["lead_changes"], 12) / 12 * 0.38     # 领先反复易主
    s += 0.28 if f["deuce"] else 0.0                # 打到 deuce
    s += max(0.0, 1 - f["max_run"] / 8) * 0.16      # 没有长连得(拉锯)
    try:
        fa, fb = (int(x) for x in f["final"].split(":"))
        s += max(0.0, 1 - abs(fa - fb) / max(1, target)) * 0.10  # 终局分差小
    except ValueError:
        pass
    s += min(f["comeback"], 8) / 8 * 0.08           # 逆转幅度
    return max(0.0, min(1.0, s))
