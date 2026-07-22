
/**
 * 羽球小程序 · 首页门户
 * 聚合全部消费者入口：信息流 / 定场 / 天梯 / 装备 / 赛事 / 教学
 */
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';

const modules = [
  { url: '/pages/feed/index', emoji: '📱', title: '信息流', desc: 'AI 懂你卡片 · 搜索决策 · 全互通跳转', color: '#22e0a1' },
  { url: '/pages/venue/index', emoji: '📍', title: '场馆约球', desc: '选球馆 · 看场地 · 订场约球', color: '#38bdf8' },
  { url: '/pages/rank/index', emoji: '🏆', title: '天梯榜', desc: '业余 Elo + 职业 BWF 双轨排名', color: '#FFD24A' },
  { url: '/pages/shop/index', emoji: '🛒', title: '装备选购', desc: 'YONEX/VICTOR/李宁/KUMPOO 多品牌', color: '#ff8a3d' },
  { url: '/pages/tournament/index', emoji: '📅', title: '羽坛赛事', desc: '全英赛/世锦赛/中国公开赛等', color: '#c07bff' },
  { url: '/pages/coaching/index', emoji: '🎓', title: '技术教学', desc: '杀球/步法/反手/战术 分类教学', color: '#f472b6' },
];

export default function Portal() {
  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-6">
      <Text className="block text-2xl font-extrabold italic text-white">🏸 羽球 · 小程序</Text>
      <Text className="mt-1 block text-sm text-white/50">C 端门户 · 信息流 / 定场 / 天梯 / 装备 / 赛事 / 教学</Text>

      <View className="mt-6 space-y-3">
        {modules.map((m) => (
          <View
            key={m.url}
            className="rounded-2xl border border-white/10 bg-white/5 p-4"
            style={{ boxShadow: `inset 4px 0 0 ${m.color}` }}
            onClick={() => Taro.navigateTo({ url: m.url })}
          >
            <View className="flex items-center gap-3">
              <Text className="text-2xl">{m.emoji}</Text>
              <View className="flex-1">
                <Text className="block text-base font-extrabold italic text-white">{m.title}</Text>
                <Text className="mt-1 block text-sm text-white/55">{m.desc}</Text>
              </View>
              <Text className="text-white/30">→</Text>
            </View>
          </View>
        ))}
      </View>

      <Text className="mt-8 block text-xs text-white/30 text-center">
        服务: NestJS :3000 · 羽球懂你卡片
      </Text>
    </View>
  );
}
