
/**
 * Agent 模块 —— Feed 卡片决策引擎。
 *
 * 复制自 Badminton 项目 rebuild/server/app/agent.py + cards.py + scoring.py + schemas.py。
 * 原 Ollama(qwen2.5:3b) 替换为 ARK API（豆包），通过 LangChain 调用。
 */
import { Injectable, Logger } from '@nestjs/common';
import { CardEntry, CardType, DecideRequest, DecideResponse, FeedbackEvent, Hook, MiniProgramLink } from './agent.dto';

const MINI_APP_ID = 'tt5c392a84c25c526301';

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
    path: 'pages/shopping/index', expectedDwellMs: 5000,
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
};

// ── 打分常量（与 Badminton scoring.py 对齐）──
const ACTION_DELTA: Record<string, number> = {
  open_miniapp: 0.50, jump: 0.20, impression: 0.00, ignore: -0.05, fast_skip: -0.45,
};
const A_COLD = 1.0, A_MIN = -1.0, A_MAX = 3.0;
const PREF_ALPHA = 0.3, BIAS_K = 0.6;

@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);
  // 内存存储（生产应落 MySQL）
  private prefs: Record<string, Record<string, number>> = {};
  private biases: Record<string, number> = {};

  /** 关键词兜底选卡 */
  private keywordFallback(query: string): string {
    const q = (query || '').trim();
    if (!q) return 'venue';
    for (const [cid, c] of Object.entries(CATALOG)) {
      if (c.keywords.some((k) => q.includes(k) || k.includes(q))) return cid;
    }
    return 'venue';
  }

  /** 构建完整卡片 */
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

  /** 暴露度门控 */
  private exposureWeight(a: number): number {
    return Math.max(0, a);
  }

  /** 单次反馈 → 参与分 */
  private engagement(action: string, consumption: number): number {
    let score = 0.5 * Math.max(0, Math.min(consumption, 1));
    score += ACTION_DELTA[action] ?? 0;
    return Math.max(0, Math.min(score, 1));
  }

  /** Feed 决策主入口 */
  async decide(req: DecideRequest): Promise<DecideResponse> {
    const query = req.query || '';
    const userId = req.userId || 'anon';

    // 通过 ARK API 调用豆包做意图判断（带关键词兜底）
    let pickedIds: string[] = [];
    let mode: 'direct' | 'recommend' = 'recommend';
    let reason = '关键词兜底';

    try {
      const llmResult = await this.callLLM(query);
      mode = llmResult.mode === 'direct' ? 'direct' : 'recommend';
      pickedIds = llmResult.cards?.filter((id: string) => CATALOG[id]) ?? [];
      reason = llmResult.reason ?? 'LLM 决策';
    } catch (err) {
      this.logger.warn(`LLM 不可用，降级关键词兜底: ${(err as Error).message}`);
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

    // 三层打分：content_bias 门控 + pref 排序
    const a = this.biases[userId] ?? A_COLD;
    const pref = this.prefs[userId] ?? {};

    if (mode === 'recommend') {
      entries.sort((a, b) => (pref[b.type] ?? 0.5) - (pref[a.type] ?? 0.5));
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

    // 更新 content_bias
    const prevA = this.biases[uid] ?? A_COLD;
    const newA = Math.max(A_MIN, Math.min(A_MAX, prevA + (eng - 0.5) * BIAS_K));
    this.biases[uid] = newA;

    // 更新卡类型偏好
    const prevPrefs = this.prefs[uid] ?? {};
    const prevP = prevPrefs[event.cardType] ?? 0.5;
    prevPrefs[event.cardType] = PREF_ALPHA * eng + (1 - PREF_ALPHA) * prevP;
    this.prefs[uid] = prevPrefs;

    return { bias: newA, prefs: prevPrefs };
  }

  /** 获取用户画像 */
  getProfile(userId: string) {
    return {
      userId,
      contentBias: this.biases[userId] ?? A_COLD,
      prefs: this.prefs[userId] ?? {},
    };
  }

  /** 调用 ARK API（豆包）做意图判断 */
  private async callLLM(query: string): Promise<{ mode: string; cards: string[]; reason: string }> {
    const arkUrl = process.env.ARK_API_URL || 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
    const arkKey = process.env.ARK_API_KEY || '';

    const catalogBrief = Object.entries(CATALOG).map(([id, c]) => ({
      id, type: c.type, keywords: c.keywords,
    }));

    const systemPrompt = `你是羽毛球 App 信息流的"卡片决策器"。
输入：用户搜索关键词 query、可选卡片目录 catalog。
任务：判断用户意图强弱，从 catalog 里选出最该推给用户的卡片(1~3 张)。
- 强意图(明确要 选购球拍 / 学技术 / 订场约球 / 看赛事) → mode="direct"，只选最相关的 1 张。
- 弱意图或没搜词(泛刷) → mode="recommend"，可选 1~3 张。
只输出 JSON：{"mode":"direct"|"recommend","cards":["<id>",...],"reason":"<一句话>"}
cards 里只能是 catalog 中存在的 id。`;

    const body = {
      model: process.env.ARK_MODEL || 'doubao-seed-1-6-lite',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `query: ${JSON.stringify(query)}\ncatalog: ${JSON.stringify(catalogBrief)}` },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    };

    const resp = await fetch(arkUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${arkKey}` },
      body: JSON.stringify(body),
    });

    if (!resp.ok) throw new Error(`ARK API ${resp.status}: ${await resp.text()}`);
    const data = await resp.json() as { choices: { message: { content: string } }[] };
    return JSON.parse(data.choices[0].message.content);
  }
}
