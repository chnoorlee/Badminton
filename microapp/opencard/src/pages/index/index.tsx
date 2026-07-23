
/**
 * 羽球懂你卡片 · 自定义 Feed 卡（OpenCard）
 * 信息流主题：体育风黑白红，左侧红色能量条，动态卡片类型。
 */
import { View, Text, Image } from '@tarojs/components';
import './index.css';
import logoImg from '../../assets/logo.svg';

interface CardView { cardType: string; intentTag: string; title: string; metric: string; chips: string[]; ctaLabel: string; }
interface CardData { contractVersion: string; displayMode: string; views: { recommend: CardView }; }

const TAG_LABEL: Record<string, string> = {
  shopping: '选购', tournament: '赛事', venue: '约球', coaching: '教学',
};

const DEFAULT_DATA: CardData = {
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

export default function Index() {
  const cardData: CardData = DEFAULT_DATA;
  const view = cardData.views.recommend;
  const tagText = TAG_LABEL[view.cardType] ?? view.cardType;
  const isDirect = view.intentTag === 'direct';
  const chips = view.chips ?? [];

  return (
    <View className="widget-root">
      <View className="card-accent" />
      <View className="card-body" __lynx_timing_flag="__lynx_timing_actual_fmp">
        <View className="card-header">
          <Image src={logoImg} mode="aspectFit" className="card-logo" />
          <Text className="card-badge">{`${tagText} · ${isDirect ? '为你直达' : '推荐'}`}</Text>
          <Text className="card-title">{view.title}</Text>
          <Text className="card-metric">{view.metric}</Text>
        </View>
        {chips.length > 0 ? (
          <View className="card-chips">
            {chips.map((c: string) => (
              <Text key={c} className="card-chip">{c}</Text>
            ))}
          </View>
        ) : null}
        <View className="card-footer">
          <View className="card-cta">
            <Text className="cta-text">{view.ctaLabel}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
