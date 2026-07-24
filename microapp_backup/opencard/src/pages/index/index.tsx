
/**
 * 羽球懂你卡片 · 半屏信息流卡片
 * 上半：卡片内容  |  下半：相关视频/抖音商城链接（空占位）
 */
import { View, Text } from '@tarojs/components';
import './index.css';

interface CardView { cardType: string; intentTag: string; title: string; metric: string; chips: string[]; ctaLabel: string; }

const TAG_LABEL: Record<string, string> = {
  shopping: '选购', tournament: '赛事', venue: '约球', coaching: '教学', rank: '天梯',
};

const FALLBACK: CardView = {
  cardType: 'venue', intentTag: 'recommend',
  title: '星跃羽毛球馆', metric: '¥25/h',
  chips: ['1.2km', '今晚有空场', '性价比之王'],
  ctaLabel: '进小程序看详情 ↗',
};

export default function Index() {
  const view: CardView = FALLBACK;
  const tagText = TAG_LABEL[view.cardType] ?? view.cardType;
  const isDirect = view.intentTag === 'direct';
  const chips = view.chips ?? [];

  return (
    <View className="widget-root">
      {/* 上半：卡片内容 */}
      <View className="card-main" __lynx_timing_flag="__lynx_timing_actual_fmp">
        <Text className="card-badge">{`${tagText} · ${isDirect ? '为你直达' : '推荐'}`}</Text>
        <Text className="card-title">{view.title}</Text>
        <Text className="card-metric">{view.metric}</Text>
        {chips.length > 0 ? (
          <View className="card-chips">
            {chips.map((c: string) => (
              <Text key={c} className="card-chip">{c}</Text>
            ))}
          </View>
        ) : null}
        <View className="card-cta">
          <Text className="cta-text">{view.ctaLabel}</Text>
        </View>
      </View>

      {/* 下半：相关链接（空占位） */}
      <View className="card-links">
        <Text className="links-title">相关推荐</Text>
        <View className="link-item">
          <View className="link-icon"><Text className="link-icon-text">🎬</Text></View>
          <Text className="link-text">相关视频</Text>
          <Text className="link-arrow">›</Text>
        </View>
        <View className="link-item">
          <View className="link-icon"><Text className="link-icon-text">🛒</Text></View>
          <Text className="link-text">抖音商城</Text>
          <Text className="link-arrow">›</Text>
        </View>
      </View>
    </View>
  );
}
