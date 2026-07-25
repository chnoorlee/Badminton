/**
 * CardData 类型定义（SSOT）。
 * 扩展业务时改本文件，并同步 server/src/card-data/card-data.types.ts 与 buildCardData() 返回值。
 */

export interface InitialViewPayload {
  title: string;
  subtitle: string;
  highlight: string;
  ctaLabel: string;
}

export interface ExpandedViewPayload {
  title: string;
  body: string;
  tags: string[];
}

/** 模板示例 views；扩展业务时在此增减 view 定义（view 名如 expanded 仅为示例，非固定） */
export interface CardDataViews {
  initial: InitialViewPayload;
  expanded: ExpandedViewPayload;
}

export interface CardData {
  contractVersion: string;
  displayMode: string;
  views: CardDataViews;
  userState?: {
    hasExpanded?: boolean;
  };
  meta?: {
    source?: string;
  };
}

/** 平台 dy_card/data 外层响应壳（固定） */
export interface DyCardApiResponse {
  success: boolean;
  data: string;
}
