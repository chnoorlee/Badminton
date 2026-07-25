import { Injectable } from '@nestjs/common';
import type { CardData } from './card-data.types';

const DEFAULT_CARD_DATA: CardData = {
  contractVersion: '1.0.0',
  displayMode: 'initial',
  views: {
    initial: {
      title: '空框架示意',
      subtitle: '自定义 Feed 卡',
      highlight: '通用微应用空框架，可在此基础上填充业务逻辑',
      ctaLabel: '展开详情',
    },
    expanded: {
      title: '开发提示',
      body: '1. 前端代码位于 src/ 目录\n2. 后端代码位于 server/ 目录',
      tags: ['opencard', 'CardDataModel', '空框架'],
    },
  },
  userState: {
    hasExpanded: false,
  },
  meta: {
    source: 'default',
  },
};

@Injectable()
export class CardDataService {
  /**
   * 组装 CardData payload。业务实现时在此读取 DB/LLM/OpenAPI，填充全部 views。
   * 返回值须符合 opencard/card-data/types.ts；未实现业务逻辑时返回 DEFAULT_CARD_DATA。
   */
  buildCardData(_openId?: string, _delegateToken?: string): CardData {
    return DEFAULT_CARD_DATA;
  }

  buildDyCardResponse(openId?: string, delegateToken?: string): { success: boolean; data: string } {
    try {
      const payload = this.buildCardData(openId, delegateToken);
      return {
        success: true,
        data: JSON.stringify(payload),
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '获取卡片数据失败';
      console.error('[CardData] build failed:', error);
      return {
        success: false,
        data: JSON.stringify({ error: message }),
      };
    }
  }
}
