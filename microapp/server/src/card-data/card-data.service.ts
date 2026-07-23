
import { Injectable } from '@nestjs/common';
import type { CardData } from './card-data.types';

const BADMINTON_CARD_DATA: CardData = {
  contractVersion: '1.0.0',
  displayMode: 'recommend',
  views: {
    recommend: {
      cardType: 'venue',
      intentTag: 'recommend',
      title: '星跃羽毛球馆',
      metric: '¥25/h',
      chips: ['1.2km', '今晚有空场', '性价比之王'],
      ctaLabel: '进小程序看详情 ↗',
    },
  },
};

@Injectable()
export class CardDataService {
  buildCardData(_openId?: string, _delegateToken?: string): CardData {
    return BADMINTON_CARD_DATA;
  }

  buildDyCardResponse(openId?: string, delegateToken?: string): { success: boolean; data: string } {
    try {
      const payload = this.buildCardData(openId, delegateToken);
      return { success: true, data: JSON.stringify(payload) };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '获取卡片数据失败';
      console.error('[CardData] build failed:', error);
      return { success: false, data: JSON.stringify({ error: message }) };
    }
  }
}
