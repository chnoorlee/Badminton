"""Feed 决策 agent —— 一次 LLM 调用完成「判意图 + 选卡」。

规则（区赛级别，逻辑先行）：
- 强意图(选购/技术/订场/赛事) → mode=direct，直达命中卡，intentTag=direct
- 弱意图/泛刷 → mode=recommend，按语义推荐
- Ollama 不可用或输出异常 → 关键词兜底，保证接口永远有返回
三层打分(engagement/pref/content_bias)在 scoring 接入后叠加，这里先打通选卡闭环。
"""
from __future__ import annotations

from . import cards, repo, scoring
from .ollama_client import OllamaError, chat_json
from .schemas import DecideRequest, DecideResponse

SYSTEM = """你是羽毛球 App 信息流的“卡片决策器”。
输入：用户搜索关键词 query、上下文 context、可选卡片目录 catalog(每项含 id/type/keywords)。
任务：判断用户意图强弱，从 catalog 里选出最该推给用户的卡片(1~3 张)。
- 强意图(明确要 选购球拍 / 学某个技术动作 / 订场约球 / 看某赛事) → mode="direct"，只选最相关的 1 张，拍脸上。
- 弱意图或没搜词(泛刷) → mode="recommend"，可选 1~3 张。
只输出 JSON，格式：
{"intent":{"type":"<简述意图>","confidence":0~1},"mode":"direct"|"recommend","cards":["<id>",...],"reason":"<一句话>"}
cards 里只能是 catalog 中存在的 id。"""


def _fallback(req: DecideRequest, reason: str) -> DecideResponse:
    cid = cards.keyword_fallback(req.query)
    card = cards.build_card(cid, intent_tag="recommend")
    return DecideResponse(
        cards=[card] if card else [],
        intent={"type": "fallback", "confidence": 0.0},
        mode="recommend",
        reason=reason,
    )


async def decide(req: DecideRequest) -> DecideResponse:
    user_msg = (
        f"query: {req.query!r}\n"
        f"context: {req.context}\n"
        f"catalog: {cards.catalog_brief()}"
    )
    try:
        out = await chat_json(SYSTEM, user_msg)
    except OllamaError as e:
        return _fallback(req, f"llm 不可用，关键词兜底: {e}")

    mode = out.get("mode", "recommend")
    mode = "direct" if mode == "direct" else "recommend"
    intent_tag = "direct" if mode == "direct" else "recommend"

    picked_ids = out.get("cards") or []
    entries = []
    for cid in picked_ids:
        card = cards.build_card(cid, intent_tag=intent_tag)
        if card:
            entries.append(card)

    # LLM 没选出有效卡 → 兜底
    if not entries:
        return _fallback(req, "llm 未返回有效卡片，关键词兜底")

    # ---- 三层打分接入 ----
    pref = repo.get_pref(req.userId)
    a = repo.get_bias(req.userId)
    if mode == "recommend":
        # ② 个性化保底:高偏好类型若被 LLM 漏选,主动补进来(否则 pref 无从体现)
        if pref:
            top = max(pref, key=pref.get)
            if pref[top] > 0.55 and top not in {e.type.value for e in entries}:
                extra = cards.build_card(top, intent_tag="recommend")
                if extra:
                    entries.append(extra)
        # 按卡类型偏好降序(pref 默认 0.5)
        entries.sort(key=lambda e: pref.get(e.type.value, 0.5), reverse=True)
        # ① content_bias 域门控：a<=0(厌恶羽毛球) 只留 1 张最小试探
        if scoring.exposure_weight(a) <= 0:
            entries = entries[:1]
    # mode == direct：强意图 override content_bias，直达卡不排序不门控

    return DecideResponse(
        cards=entries,
        intent=out.get("intent", {}),
        mode=mode,  # type: ignore[arg-type]
        reason=f"{out.get('reason', '')} | a={a:.2f}",
    )
