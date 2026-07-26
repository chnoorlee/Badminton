
/**
 * Agent 模块 —— Feed 卡片决策引擎。
 *
 * 依赖：DeepSeek V4 API（OpenAI 兼容接口），通过 fetch 直调。
 * 原 Ollama(qwen2.5:3b) → ARK API → DeepSeek V4。
 * 三层打分（content_bias / pref / engagement）与 Badminton scoring.py 对齐。
 */
import { Injectable, Logger } from '@nestjs/common';
import { CardEntry, CardType, DecideRequest, DecideResponse, FeedbackEvent } from './agent.dto';
import { DatabaseService } from '../database/database.service';

const MINI_APP_ID = 'tt5c392a84c25c526301';
const DEEPSEEK_BASE = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';
const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY?.trim();
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';

interface CoachingFeedRow {
  id: number;
  title: string;
  category: string | null;
  level: string | null;
  coach: string | null;
  video_url: string | null;
  cover_url: string | null;
  tags: string | null;
}

interface TournamentFeedRow {
  tid: number;
  name: string;
  series_name: string | null;
  year: number;
  level: string | null;
  location: string | null;
  date_start: string | null;
}

interface ShoppingFeedRow {
  id: number;
  name: string;
  brand: string | null;
  price: number | null;
  play_style: string | null;
  image_url: string | null;
  sales: number | null;
}

interface VenueFeedRow {
  id: number;
  name: string;
  distance_km: number;
  price_per_hour: number;
  rating: number;
  tags: string | null;
  open_slot: string | null;
}

// ── 卡片目录（与 Badminton cards.py 对齐）──
const CATALOG: Record<string, {
  type: CardType; title: string; keywords: string[];
  hook: { title: string; metric: string };
  chips: string[];
  path: string;
  expectedDwellMs: number;
}> = {
  shopping: {
    type: CardType.SHOPPING, title: 'YONEX 天斧 99 Pro',
    keywords: ['装备', '球拍', '球线', '球鞋', '换线', '购物', '选购', '买拍'],
    hook: { title: 'YONEX 天斧 99 Pro', metric: '¥1,380' },
    chips: ['进攻型', '4U', '推荐磅数 26-28'],
    path: 'pages/shop/index', expectedDwellMs: 5000,
  },
  tournament: {
    type: CardType.TOURNAMENT, title: '安赛龙 vs 石宇奇',
    keywords: ['赛事', '比赛', '报名', '赛程', '对阵', '直播', '开赛'],
    hook: { title: '安赛龙 vs 石宇奇', metric: '20:00' },
    chips: ['全英赛 半决赛', 'H2H 4-3', '开赛提醒'],
    path: 'pages/tournament/index', expectedDwellMs: 4000,
  },
  venue: {
    type: CardType.VENUE, title: '星跃羽毛球馆',
    keywords: ['场馆', '订场', '约球', '球馆', '附近', '价格', '今晚'],
    hook: { title: '星跃羽毛球馆', metric: '¥25/h' },
    chips: ['1.2km', '今晚有空场', '性价比之王'],
    path: 'pages/venue/index', expectedDwellMs: 4500,
  },
  coaching: {
    type: CardType.COACHING, title: '杀球上网衔接',
    keywords: ['教学', '技术', '杀球', '步法', '反手', '动作', '怎么练'],
    hook: { title: '杀球上网衔接', metric: '5 步'},
    chips: ['进攻衔接', '俯视跑位', '0.5x 慢放'],
    path: 'pages/coaching/index', expectedDwellMs: 6000,
  },
  rank: {
    type: CardType.RANK, title: '🏆 天梯排行榜',
    keywords: ['天梯', '排名', 'ELO', '积分', '排行榜', '等级', 'BWF', '世界排名', '水平'],
    hook: { title: '🏆 天梯排行榜', metric: 'ELO 1200+' },
    chips: ['业余 Elo', '职业 BWF', '158 名选手'],
    path: 'pages/rank/index', expectedDwellMs: 4500,
  },
};

// ── 打分常量 ──
const ACTION_DELTA: Record<string, number> = {
  open_miniapp: 0.50, jump: 0.20, impression: 0.00, ignore: -0.05, fast_skip: -0.45,
};
const A_COLD = 1.0, A_MIN = -1.0, A_MAX = 3.0;
const PREF_ALPHA = 0.3, BIAS_K = 0.6;

@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);
  private prefs: Record<string, Record<string, number>> = {};
  private biases: Record<string, number> = {};

  constructor(private readonly db: DatabaseService) {}

  listContent(options: { cursor?: number; limit?: number; type?: string; query?: string; userId?: string }) {
    const cursor = Math.max(0, Number(options.cursor) || 0);
    const limit = Math.min(20, Math.max(1, Number(options.limit) || 8));
    const query = (options.query ?? '').trim().slice(0, 40);
    const like = `%${query}%`;
    const userId = options.userId || 'local-user';
    const cards: Array<Record<string, unknown>> = [];

    if (!options.type || options.type === 'coaching') {
      const rows = this.db.all<CoachingFeedRow>(
        'feed',
        `SELECT id, title, category, level, coach, video_url, cover_url, tags
         FROM coaching_video
         WHERE (? = '' OR title LIKE ? OR tags LIKE ?)
         ORDER BY id DESC LIMIT 12`,
        [query, like, like],
      );
      cards.push(...rows.map((row) => ({
        id: `coaching-${row.id}`,
        type: 'coaching',
        title: row.title,
        summary: `${row.coach || '羽球教练'} · ${row.tags || row.category}`,
        badge: row.level || '教学',
        metric: row.category || '技术拆解',
        mediaType: 'video',
        mediaUrl: row.video_url,
        coverUrl: row.cover_url,
        route: `/pages/coaching/index?id=${row.id}`,
        hot: 88 - Number(row.id),
      })));
    }

    if (!options.type || options.type === 'tournament') {
      const rows = this.db.all<TournamentFeedRow>(
        'feed',
        `SELECT tid, name, series_name, year, level, location, date_start
         FROM tour_event
         WHERE (? = '' OR name LIKE ? OR series_name LIKE ?)
         ORDER BY year DESC, tid DESC LIMIT 12`,
        [query, like, like],
      );
      cards.push(...rows.map((row) => ({
        id: `tournament-${row.tid}`,
        type: 'tournament',
        title: row.name,
        summary: `${row.series_name || '羽坛赛事'} · ${row.location || '赛程数据'}`,
        badge: '赛事',
        metric: row.date_start || `${row.year} 赛季`,
        mediaType: 'article',
        route: `/pages/tournament/index?id=${row.tid}`,
        hot: Number(row.year) || 0,
      })));
    }

    if (!options.type || options.type === 'shopping') {
      const rows = this.db.all<ShoppingFeedRow>(
        'feed',
        `SELECT id, name, brand, price, play_style, image_url, sales
         FROM shop_racket
         WHERE (? = '' OR name LIKE ? OR brand LIKE ? OR play_style LIKE ?)
         ORDER BY COALESCE(sales, 0) DESC, id LIMIT 12`,
        [query, like, like, like],
      );
      cards.push(...rows.map((row) => ({
        id: `shopping-${row.id}`,
        type: 'shopping',
        title: row.name,
        summary: `${row.brand || '精选装备'} · ${row.play_style || '全能型'}`,
        badge: '装备测评',
        metric: row.price && row.price > 0 ? `¥${Math.round(row.price)}` : '价格待核验',
        mediaType: 'product',
        coverUrl: row.image_url,
        route: `/pages/shop/index?id=${row.id}&category=racket`,
        hot: Number(row.sales) || 0,
      })));
    }

    if (!options.type || options.type === 'venue') {
      const rows = this.db.all<VenueFeedRow>(
        'badminton',
         `SELECT id, name, distance_km, price_per_hour, rating, tags, open_slot
         FROM venue_court
         WHERE distance_km IS NOT NULL
           AND rating IS NOT NULL
           AND (? = '' OR name LIKE ? OR tags LIKE ?)
         ORDER BY rating DESC, distance_km ASC LIMIT 12`,
        [query, like, like],
      );
      cards.push(...rows.map((row) => ({
        id: `venue-${row.id}`,
        type: 'venue',
        title: row.name,
        summary: `${row.distance_km}km · ${row.tags || '优质场地'} · ${row.rating}分`,
        badge: '附近好场',
        metric: row.open_slot || `¥${row.price_per_hour}/小时`,
        mediaType: 'venue',
        route: `/pages/venue/index?id=${row.id}`,
        hot: Number(row.rating) * 100,
      })));
    }

    const typeOrder: Record<string, number> = { venue: 0, coaching: 1, tournament: 2, shopping: 3 };
    cards.sort((left, right) => {
      const order = (typeOrder[String(left.type)] ?? 9) - (typeOrder[String(right.type)] ?? 9);
      return order || Number(right.hot) - Number(left.hot);
    });

    const page = cards.slice(cursor, cursor + limit).map((card) => {
      const state = this.db.get<{ liked: number; favorited: number }>(
        'feed',
        'SELECT liked, favorited FROM feed_interaction WHERE user_id = ? AND content_id = ?',
        [userId, card.id],
      );
      const commentCount = this.db.get<{ count: number }>(
        'feed',
        'SELECT COUNT(*) AS count FROM feed_comment WHERE content_id = ?',
        [card.id],
      );
      return {
        ...card,
        liked: Boolean(state?.liked),
        favorited: Boolean(state?.favorited),
        commentCount: commentCount?.count ?? 0,
      };
    });

    const nextCursor = cursor + page.length;
    return { items: page, nextCursor: nextCursor < cards.length ? nextCursor : null, total: cards.length };
  }

  interact(userId: string, contentId: string, action: 'like' | 'favorite') {
    const current = this.db.get<{ liked: number; favorited: number }>(
      'feed',
      'SELECT liked, favorited FROM feed_interaction WHERE user_id = ? AND content_id = ?',
      [userId, contentId],
    ) ?? { liked: 0, favorited: 0 };
    const next = {
      liked: action === 'like' ? (current.liked ? 0 : 1) : current.liked,
      favorited: action === 'favorite' ? (current.favorited ? 0 : 1) : current.favorited,
    };
    this.db.run(
      'feed',
      `INSERT INTO feed_interaction(user_id, content_id, liked, favorited, updated_ts)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, content_id) DO UPDATE SET
         liked = excluded.liked, favorited = excluded.favorited, updated_ts = excluded.updated_ts`,
      [userId, contentId, next.liked, next.favorited, Date.now() / 1000],
    );
    return { liked: Boolean(next.liked), favorited: Boolean(next.favorited) };
  }

  comments(contentId: string) {
    return this.db.all(
      'feed',
      `SELECT id, user_id AS userId, body, created_ts AS createdTs
       FROM feed_comment WHERE content_id = ? ORDER BY created_ts DESC LIMIT 30`,
      [contentId],
    );
  }

  addComment(contentId: string, userId: string, body: string) {
    const normalized = body.trim().slice(0, 200);
    if (!normalized) return null;
    const result = this.db.run(
      'feed',
      'INSERT INTO feed_comment(content_id, user_id, body, created_ts) VALUES (?, ?, ?, ?)',
      [contentId, userId || 'local-user', normalized, Date.now() / 1000],
    );
    return this.db.get('feed', 'SELECT * FROM feed_comment WHERE id = ?', [result.lastInsertRowid]);
  }

  /** 关键词兜底选卡 */
  private keywordFallback(query: string): string {
    const q = (query || '').trim();
    if (!q) return 'venue';
    for (const [cid, c] of Object.entries(CATALOG)) {
      if (c.keywords.some((k) => q.includes(k) || k.includes(q))) return cid;
    }
    return 'venue';
  }

  buildCard(cardId: string, intentTag: 'direct' | 'recommend'): CardEntry | null {
    const c = CATALOG[cardId];
    if (!c) return null;
    return {
      id: cardId, type: c.type, title: c.title,
      hook: { title: c.hook.title, metric: c.hook.metric },
      preview: { chips: c.chips },
      deeplink: { appId: MINI_APP_ID, path: c.path },
      keywords: c.keywords, intentTag, expectedDwellMs: c.expectedDwellMs,
    };
  }

  private exposureWeight(a: number): number { return Math.max(0, a); }

  private engagement(action: string, consumption: number): number {
    let score = 0.5 * Math.max(0, Math.min(consumption, 1));
    score += ACTION_DELTA[action] ?? 0;
    return Math.max(0, Math.min(score, 1));
  }

  /** Feed 决策主入口 */
  async decide(req: DecideRequest): Promise<DecideResponse> {
    const query = req.query || '';
    const userId = req.userId || 'anon';

    let pickedIds: string[] = [];
    let mode: 'direct' | 'recommend' = 'recommend';
    let reason = '关键词兜底';

    try {
      const llmResult = await this.callDeepSeek(query);
      mode = llmResult.mode === 'direct' ? 'direct' : 'recommend';
      pickedIds = llmResult.cards?.filter((id: string) => CATALOG[id]) ?? [];
      reason = llmResult.reason ?? 'DeepSeek 决策';
    } catch (err) {
      this.logger.warn(`DeepSeek 不可用，降级关键词兜底: ${(err as Error).message}`);
      pickedIds = [this.keywordFallback(query)];
    }

    if (!pickedIds.length) pickedIds = [this.keywordFallback(query)];

    const entries: CardEntry[] = [];
    const intentTag = mode === 'direct' ? 'direct' as const : 'recommend' as const;

    for (const cid of pickedIds) {
      const card = this.buildCard(cid, intentTag);
      if (card) entries.push(card);
    }
    if (!entries.length) {
      const fallback = this.buildCard(this.keywordFallback(query), 'recommend');
      if (fallback) entries.push(fallback);
    }

    const a = this.biases[userId] ?? A_COLD;
    const pref = this.prefs[userId] ?? {};

    if (mode === 'recommend') {
      entries.sort((x, y) => (pref[y.type] ?? 0.5) - (pref[x.type] ?? 0.5));
      if (this.exposureWeight(a) <= 0) entries.splice(1);
    }

    return {
      cards: entries,
      intent: { type: mode === 'direct' ? 'strong' : 'weak', confidence: mode === 'direct' ? 0.9 : 0.5 },
      mode, reason: `${reason} | a=${a.toFixed(2)}`,
    };
  }

  /** 反馈埋点 + 增量更新画像 */
  applyFeedback(event: FeedbackEvent): { bias: number; prefs: Record<string, number> } {
    const uid = event.userId || 'anon';
    const eng = this.engagement(event.action, event.consumption ?? 0);
    const prevA = this.biases[uid] ?? A_COLD;
    const newA = Math.max(A_MIN, Math.min(A_MAX, prevA + (eng - 0.5) * BIAS_K));
    this.biases[uid] = newA;
    const prevPrefs = this.prefs[uid] ?? {};
    const prevP = prevPrefs[event.cardType] ?? 0.5;
    prevPrefs[event.cardType] = PREF_ALPHA * eng + (1 - PREF_ALPHA) * prevP;
    this.prefs[uid] = prevPrefs;
    return { bias: newA, prefs: prevPrefs };
  }

  getProfile(userId: string) {
    return { userId, contentBias: this.biases[userId] ?? A_COLD, prefs: this.prefs[userId] ?? {} };
  }

  // ── DeepSeek V4 API 调用 ──
  private async callDeepSeek(query: string): Promise<{ mode: string; cards: string[]; reason: string }> {
    if (!DEEPSEEK_KEY) throw new Error('DEEPSEEK_API_KEY is not configured');

    const catalogBrief = Object.entries(CATALOG).map(([id, c]) => ({ id, type: c.type, keywords: c.keywords }));

    const systemPrompt = `你是羽毛球 App 信息流的"卡片决策器"。
输入：用户搜索关键词 query、可选卡片目录 catalog。
任务：判断用户意图强弱，从 catalog 里选出最该推给用户的卡片(1~3 张)。
- 强意图(明确要 选购球拍 / 学技术 / 订场约球 / 看赛事) → mode="direct"，只选最相关的 1 张。
- 弱意图或没搜词(泛刷) → mode="recommend"，可选 1~3 张。
只输出 JSON：{"mode":"direct"|"recommend","cards":["<id>",...],"reason":"<一句话>"}
cards 里只能是 catalog 中存在的 id。`;

    const body = {
      model: DEEPSEEK_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `query: ${JSON.stringify(query)}\ncatalog: ${JSON.stringify(catalogBrief)}` },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    };

    const resp = await fetch(`${DEEPSEEK_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${DEEPSEEK_KEY}` },
      body: JSON.stringify(body),
    });

    if (!resp.ok) throw new Error(`DeepSeek API ${resp.status}: ${await resp.text()}`);
    const data = await resp.json() as { choices: { message: { content: string } }[] };
    return JSON.parse(data.choices[0].message.content);
  }
}
