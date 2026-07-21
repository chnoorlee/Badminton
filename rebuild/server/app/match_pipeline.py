"""对局分析管线:一功能一 Agent,逐级把原始 timeline 提炼成语义结论,LLM 只在末端集成。

  timeline(原始逐分回合)
    → ① analyze_scoring    得分分析:每方得分、得分方式(主动制胜/对方失误)、连得段
    → ② analyze_result     输赢分析:胜负/比分/是否逆转/deuce/分差
    → ③ analyze_intensity  激烈度:规则算数值(可靠)+分级
    → ④ integrate(LLM)     集成:拿①②③的"人话结论"写解说,不碰原始比分数字

每个 Agent 单一职责、可独立测试。LLM 只负责把已语义化的结论组织成解说文案。
"""
from __future__ import annotations

from .ollama_client import OllamaError, chat_json
from .timeline import build_timeline

# 得分原因分类(得分方式)
_ACTIVE = {"winner"}                    # 主动制胜球
_OPP_ERR = {"out", "net", "miss", "foul", "service_fault"}  # 对方失误/违例送分


# ---------- ① 得分分析 ----------
def analyze_scoring(tl: dict) -> dict:
    rallies = tl["rallies"]
    a_pts = sum(1 for r in rallies if r["side"] == "a")
    b_pts = sum(1 for r in rallies if r["side"] == "b")
    reason_count: dict[str, int] = {}
    for r in rallies:
        reason_count[r["reason"]] = reason_count.get(r["reason"], 0) + 1
    active = sum(v for k, v in reason_count.items() if k in _ACTIVE)
    opp_err = sum(v for k, v in reason_count.items() if k in _OPP_ERR)
    # 连得段(>=3 连得)
    streaks, cur_side, cur = [], None, 0
    for r in rallies:
        if r["side"] == cur_side:
            cur += 1
        else:
            if cur >= 3:
                streaks.append({"side": cur_side, "run": cur})
            cur_side, cur = r["side"], 1
    if cur >= 3:
        streaks.append({"side": cur_side, "run": cur})
    return {"a_points": a_pts, "b_points": b_pts, "total": len(rallies),
            "active_wins": active, "opponent_errors": opp_err,
            "reason_count": reason_count, "streaks": streaks}


# ---------- ② 输赢分析 ----------
def analyze_result(tl: dict) -> dict:
    f = tl["features"]
    ws = f["winner"]
    winner = tl["side_a"] if ws == "a" else tl["side_b"]
    loser = tl["side_b"] if ws == "a" else tl["side_a"]
    fa, fb = (int(x) for x in f["final"].split(":"))
    return {"winner": winner, "loser": loser, "winner_side": ws, "final": f["final"],
            "deuce": f["deuce"], "comeback": f["comeback"], "lead_changes": f["lead_changes"],
            "is_reversal": f["comeback"] >= 4, "margin": abs(fa - fb)}


# ---------- ③ 激烈度分析 ----------
def analyze_intensity(tl: dict) -> dict:
    inten = tl["intensity"]  # timeline 里已用 rule_intensity 算好(数值可靠)
    level = "一边倒碾压" if inten < 0.15 else ("胶着鏖战" if inten > 0.55 else "有来有回")
    return {"intensity": inten, "level": level}


# ---------- ④ LLM 集成(只拿结论,不碰原始数字) ----------
async def integrate(scoring: dict, result: dict, intensity: dict) -> str:
    brief = (
        f"{result['winner']} 以 {result['final']} 击败 {result['loser']};"
        f"整体{intensity['level']};"
        + ("打到 deuce 局点鏖战;" if result["deuce"] else "")
        + (f"{result['winner']}曾落后 {result['comeback']} 分完成逆转;" if result["is_reversal"] else "")
        + f"全场领先易主 {result['lead_changes']} 次;"
        + f"胜方主动制胜 {scoring['active_wins']} 分、对方失误送出 {scoring['opponent_errors']} 分。"
    )
    sys = ("你是资深羽毛球解说员。严格依据给定的比赛结论写一句 25 字内的生动解说,贴合激烈程度;"
           "只能用结论里出现的事实,不得编造未提及的情节(例如结论没说逆转,就绝不能写'逆转/连扳')。只输出 JSON。")
    user = f"比赛结论:{brief}\nJSON: {{\"comment\": \"...\"}}"
    try:
        out = await chat_json(sys, user)
        return str(out.get("comment", "")).strip()
    except (OllamaError, ValueError, TypeError, KeyError):
        return ""


async def analyze(match_id: int) -> dict | None:
    """跑完整管线。"""
    tl = build_timeline(match_id)
    if not tl:
        return None
    scoring = analyze_scoring(tl)
    result = analyze_result(tl)
    intensity = analyze_intensity(tl)
    comment = await integrate(scoring, result, intensity)
    return {"match_id": match_id, "scoring": scoring, "result": result,
            "intensity": intensity, "comment": comment,
            "by": "pipeline+llm" if comment else "pipeline"}
