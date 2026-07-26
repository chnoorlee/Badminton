
/** Feed 卡片数据契约（与前端类型对齐） */
export enum CardType {
  SHOPPING = 'shopping',
  TOURNAMENT = 'tournament',
  VENUE = 'venue',
  COACHING = 'coaching',
  RANK = 'rank',
}

export class MiniProgramLink {
  appId: string;
  path: string;
  params?: Record<string, string>;
}

export class Hook {
  title: string;
  metric?: string;
  image?: string;
}

export class CardEntry {
  id: string;
  type: CardType;
  title: string;
  hook: Hook;
  preview: Record<string, unknown>;
  deeplink: MiniProgramLink;
  keywords: string[];
  intentTag: 'direct' | 'recommend';
  expectedDwellMs: number;
}

export class DecideRequest {
  query: string;
  userId: string;
  context: Record<string, unknown>;
}

export class DecideResponse {
  cards: CardEntry[];
  cursor?: string;
  intent: { type?: string; confidence?: number };
  mode: 'direct' | 'recommend';
  reason: string;
}

export class FeedbackEvent {
  userId: string;
  cardId: string;
  cardType: CardType;
  action: 'impression' | 'open_miniapp' | 'jump' | 'ignore' | 'fast_skip';
  dwellMs: number;
  consumption: number;
  visibleRatio: number;
}
