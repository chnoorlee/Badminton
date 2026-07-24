
import { Injectable } from '@nestjs/common';
import { AgentService } from '../agent/agent.service';
import type { CardData } from './card-data.types';

const FALLBACK: CardData = {
  contractVersion: '1.0.0', displayMode: 'recommend',
  views: { recommend: { cardType: 'venue', intentTag: 'recommend', title: '星跃羽毛球馆', metric: '¥25/h', chips: ['1.2km', '今晚有空场', '性价比之王'], ctaLabel: '进小程序看详情 ↗' } },
};

@Injectable()
export class CardDataService {
  constructor(private readonly agentService: AgentService) {}

  buildCardData(openId?: string, _delegateToken?: string): CardData {
    // 推流机制：空 query → Agent 根据用户画像推荐卡片
    const result = this.agentService.buildCard('venue', 'recommend');
    if (!result) return FALLBACK;
    return {
      contractVersion: '1.0.0',
      displayMode: 'recommend',
      views: {
        recommend: {
          cardType: result.type,
          intentTag: result.intentTag,
          title: result.hook.title,
          metric: result.hook.metric ?? '',
          chips: (result.preview?.chips as string[]) ?? [],
          ctaLabel: '进小程序看详情 ↗',
        },
      },
    };
  }

  buildDyCardResponse(openId?: string, delegateToken?: string): { success: boolean; data: string } {
    try {
      const payload = this.buildCardData(openId, delegateToken);
      return { success: true, data: JSON.stringify(payload) };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '获取卡片数据失败';
      return { success: false, data: JSON.stringify({ error: message }) };
    }
  }
}
