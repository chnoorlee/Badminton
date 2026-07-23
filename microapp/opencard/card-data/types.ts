
/**
 * CardData 类型定义（SSOT）—— 羽球懂你卡片。
 * 与 server/src/card-data/card-data.types.ts 保持同步。
 */

export interface CardViewPayload {
  cardType: string;
  intentTag: string;
  title: string;
  metric: string;
  chips: string[];
  ctaLabel: string;
}

export interface CardDataViews {
  recommend: CardViewPayload;
}

export interface CardData {
  contractVersion: string;
  displayMode: string;
  views: CardDataViews;
  userState?: Record<string, unknown>;
  meta?: { source?: string };
}

export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
