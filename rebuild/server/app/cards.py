"""服务端卡片目录（catalog）。

feed-agent 只输出「推哪张卡(id) + 意图」，卡片的 hook/preview/deeplink 等
展示数据由这里补全成完整 CardEntry。真实环境这些 preview 会来自业务库，
本轮先用 mock 数据把闭环跑通。
"""
from __future__ import annotations

from .schemas import CardEntry, CardType, Hook, MiniProgramLink

MINI_APP_ID = "tt-badminton-user"

# 每类卡片一条 catalog 记录（id 与 type 同名，先一类一张；后续可扩展成多张）
CATALOG: dict[str, dict] = {
    "shopping": {
        "type": CardType.shopping,
        "title": "YONEX 天斧 99 Pro",
        "keywords": ["装备", "球拍", "球线", "球鞋", "换线", "购物", "选购", "买拍"],
        "hook": {"title": "YONEX 天斧 99 Pro", "metric": "¥1,380"},
        "preview": {"chips": ["进攻型", "4U", "推荐磅数 26-28"]},
        "path": "pages/shopping/detail",
        "expectedDwellMs": 5000,
    },
    "tournament": {
        "type": CardType.tournament,
        "title": "安赛龙 vs 石宇奇",
        "keywords": ["赛事", "比赛", "报名", "赛程", "对阵", "直播", "开赛"],
        "hook": {"title": "安赛龙 vs 石宇奇", "metric": "20:00"},
        "preview": {"chips": ["全英赛 半决赛", "H2H 4-3", "开赛提醒"]},
        "path": "pages/tournament/detail",
        "expectedDwellMs": 4000,
    },
    "venue": {
        "type": CardType.venue,
        "title": "星跃羽毛球馆",
        "keywords": ["场馆", "订场", "约球", "球馆", "附近", "价格", "今晚"],
        "hook": {"title": "星跃羽毛球馆", "metric": "¥25/h"},
        "preview": {"chips": ["1.2km", "今晚有空场", "性价比之王"]},
        "path": "pages/venue/detail",
        "expectedDwellMs": 4500,
    },
    "coaching": {
        "type": CardType.coaching,
        "title": "杀球上网衔接",
        "keywords": ["教学", "技术", "杀球", "步法", "反手", "动作", "怎么练"],
        "hook": {"title": "杀球上网衔接", "metric": "5 步"},
        "preview": {"chips": ["进攻衔接", "俯视跑位", "0.5x 慢放"]},
        "path": "pages/coaching/detail",
        "expectedDwellMs": 6000,
    },
}

CARD_IDS = list(CATALOG.keys())


def catalog_brief() -> list[dict]:
    """给 LLM 看的精简目录：只含 id / type / keywords，用于选卡。"""
    return [
        {"id": cid, "type": c["type"].value, "keywords": c["keywords"]}
        for cid, c in CATALOG.items()
    ]


def _build_venue_card(intent_tag: str) -> CardEntry | None:
    """场馆卡接真实数据:从 court_stats 选一个球馆(有 pro/评分高优先),
    展示 Elo 范围 + 在场 pro,而非写死的 mock。"""
    from .venue_repo import court_stats
    stats = court_stats()
    if not stats:
        return None
    court = max(stats, key=lambda s: (len(s.get("pros") or []), s.get("rating") or 0))
    chips: list[str] = []
    if court.get("distance_km") is not None:
        chips.append(f"{court['distance_km']}km")
    if court.get("elo_low") is not None:
        chips.append(f"水平 Elo {court['elo_low']}~{court['elo_high']}")
    pros = court.get("pros") or []
    if pros:
        chips.append(f"🏅{pros[0]['name'].split()[0]} 在场")
    return CardEntry(
        id="venue", type=CardType.venue, title=court["name"],
        hook=Hook(title=court["name"], metric=f"¥{court['price_per_hour']}/h"),
        preview={"chips": chips, "elo_min": court.get("elo_min"), "elo_max": court.get("elo_max"),
                 "rating": court.get("rating"), "player_count": court.get("player_count"),
                 "pros": [p["name"] for p in pros]},
        deeplink=MiniProgramLink(appId=MINI_APP_ID, path="pages/venue/detail",
                                 params={"court_id": str(court["id"])}),
        keywords=CATALOG["venue"]["keywords"],
        intentTag=intent_tag,  # type: ignore[arg-type]
        expectedDwellMs=4500,
    )


def _build_shopping_card(intent_tag: str) -> CardEntry | None:
    """选购卡接真实数据:从 shop_racket 取一支热门球拍(有图优先)。"""
    try:
        from .shopping_repo import list_items
        items = [p for p in list_items("racket") if p.get("image_url")]
        if not items:
            return None
        p = items[0]
        chips = [c for c in (p.get("play_style"), p.get("weight_class"),
                             p.get("brand")) if c]
        price = p.get("price") or 0
        return CardEntry(
            id="shopping", type=CardType.shopping, title=p["name"],
            hook=Hook(title=p["name"], metric=f"¥{price:g}" if price else "官网询价"),
            preview={"chips": chips, "image_url": p.get("image_url"), "brand": p.get("brand")},
            deeplink=MiniProgramLink(appId=MINI_APP_ID, path="pages/shopping/detail",
                                     params={"id": str(p["id"])}),
            keywords=CATALOG["shopping"]["keywords"],
            intentTag=intent_tag,  # type: ignore[arg-type]
            expectedDwellMs=5000,
        )
    except Exception:
        return None


def _build_tournament_card(intent_tag: str) -> CardEntry | None:
    """赛事卡接真实数据:从 tour_event 取最近一场赛事。"""
    try:
        from .tour_repo import list_events
        evs = list_events()
        if not evs:
            return None
        e = evs[0]
        chips = [c for c in (e.get("series_name"), str(e["year"]) if e.get("year") else None) if c]
        return CardEntry(
            id="tournament", type=CardType.tournament, title=e["name"],
            hook=Hook(title=e["name"], metric=str(e["year"]) if e.get("year") else "历届"),
            preview={"chips": chips, "series": e.get("series_name")},
            deeplink=MiniProgramLink(appId=MINI_APP_ID, path="pages/tournament/detail",
                                     params={"tid": str(e["tid"])}),
            keywords=CATALOG["tournament"]["keywords"],
            intentTag=intent_tag,  # type: ignore[arg-type]
            expectedDwellMs=4000,
        )
    except Exception:
        return None


def build_card(card_id: str, intent_tag: str = "recommend") -> CardEntry | None:
    """把 catalog 记录补全成完整 CardEntry。venue/shopping/tournament 卡接真实数据。"""
    if card_id == "venue":
        vc = _build_venue_card(intent_tag)
        if vc:
            return vc
    if card_id == "shopping":
        sc = _build_shopping_card(intent_tag)
        if sc:
            return sc
    if card_id == "tournament":
        tc = _build_tournament_card(intent_tag)
        if tc:
            return tc
    c = CATALOG.get(card_id)
    if not c:
        return None
    return CardEntry(
        id=card_id,
        type=c["type"],
        title=c["title"],
        hook=Hook(**c["hook"]),
        preview=c["preview"],
        deeplink=MiniProgramLink(appId=MINI_APP_ID, path=c["path"]),
        keywords=c["keywords"],
        intentTag=intent_tag,  # type: ignore[arg-type]
        expectedDwellMs=c["expectedDwellMs"],
    )


def keyword_fallback(query: str) -> str:
    """LLM 不可用/解析失败时的兜底选卡：关键词命中 → 该卡，否则默认场馆。"""
    q = (query or "").strip()
    if q:
        for cid, c in CATALOG.items():
            if any(k in q or q in k for k in c["keywords"]):
                return cid
    return "venue"
