/**
 * 卡片层数据契约。
 *
 * 架构:  抖音搜索关键词 → 服务器(抖音官方 LLM) 决定推哪张卡 → 推流推出
 *        → 卡片层(本工程)渲染卡片 + 卡片间全互通跳转 + 卡片上小程序入口
 *        → 小程序看详细信息
 *
 * 卡片层只负责「消费被推的卡片 / 卡片间跳转 / 跳小程序」,
 * 「关键词→选哪张卡」的逻辑在服务器侧(本工程用 mock-push 模拟)。
 */

/** 卡片种类。服务器决定推哪些,前端按 type 找到对应组件渲染。 */
export type CardType =
  | "shopping" // 装备/购物
  | "tournament" // 赛事
  | "venue" // 场馆/约球
  | "coaching"; // 教学

/** 抖音小程序 deeplink,卡片上的「进入小程序」入口跳这里看详细信息。 */
export interface MiniProgramLink {
  /** 抖音小程序 appId */
  appId: string;
  /** 小程序内页面路径,如 "pages/tournament/detail" */
  path: string;
  /** 附加参数,拼到 path 上 */
  params?: Record<string, string>;
}

/**
 * 一张卡片的定义(静态元数据)。登记在 registry 里。
 * preview 数据在真实环境由服务器推送时携带;本轮各卡片组件自带 mock 数据,
 * 所以 preview 先留空,待接入真实推送再填。
 */
export interface CardDef {
  id: CardType;
  /** 卡片标题,用于 switcher / 历史面包屑展示 */
  title: string;
  /** 该卡片的全屏背板主题(复用 CourtBackdrop 的 page) */
  backdrop: "shopping" | "tournament" | "venue" | "coaching";
  /** 卡片是否自带全屏版面(如场馆地图页),自带则舞台不再套 header/边距 */
  fullBleed?: boolean;
  /** 服务器/LLM 侧用于「关键词→卡片」匹配的词。前端不做匹配,仅 mock 用。 */
  keywords: string[];
  /** 卡片上「进入小程序」入口的目标 */
  miniProgram: MiniProgramLink;
}

/** 卡片钩子区:3 秒抓眼球的内容(服务器/agent 生成)。 */
export interface Hook {
  title: string;
  metric?: string;
  image?: string;
}

/**
 * 服务器/LLM-agent 推给卡片层的完整一张卡(动态)。
 * 与服务端 server/app/schemas.py 的 CardEntry 对齐。
 */
export interface CardEntry {
  id: string;
  type: CardType;
  title: string;
  hook: Hook;
  preview: Record<string, unknown>;
  deeplink: MiniProgramLink;
  keywords: string[];
  /** direct=强意图直达(拍脸上) / recommend=概率推荐 */
  intentTag: "direct" | "recommend";
  /** watch_ratio 的分母基准(毫秒) */
  expectedDwellMs: number;
}

/** /feed/decide 的返回 */
export interface DecideResponse {
  cards: CardEntry[];
  cursor?: string | null;
  intent: { type?: string; confidence?: number };
  mode: "direct" | "recommend";
  reason: string;
}

/** 卡片消费埋点(上报 /feed/feedback) */
export interface FeedbackEvent {
  userId?: string;
  cardId: string;
  cardType: CardType;
  action: "impression" | "open_miniapp" | "jump" | "ignore" | "fast_skip";
  dwellMs?: number;
  /** 观看时长百分比 0~1(流媒体核心特征) */
  consumption?: number;
  visibleRatio?: number;
}
