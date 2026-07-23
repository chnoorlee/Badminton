
/**
 * 羽球小程序 · 首页门户
 * 用户端（C 端）入口 + 场馆端（B 端）入口
 */
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import logoImg from '@/assets/logo.svg';

const consumerModules = [
  { url: '/pages/feed/index', emoji: '📱', title: '信息流', desc: 'AI 懂你卡片 · 搜索决策 · 全互通跳转', color: '#22e0a1' },
  { url: '/pages/venue/index', emoji: '📍', title: '场馆约球', desc: '选球馆 · 看场地 · 订场约球', color: '#38bdf8' },
  { url: '/pages/rank/index', emoji: '🏆', title: '天梯榜', desc: '业余 Elo + 职业 BWF 双轨排名', color: '#FFD24A' },
  { url: '/pages/shop/index', emoji: '🛒', title: '装备选购', desc: 'YONEX/VICTOR/李宁/KUMPOO 多品牌', color: '#ff8a3d' },
  { url: '/pages/tournament/index', emoji: '📅', title: '羽坛赛事', desc: '全英赛/世锦赛/中国公开赛等', color: '#c07bff' },
  { url: '/pages/coaching/index', emoji: '🎓', title: '技术教学', desc: '杀球/步法/反手/战术 分类教学', color: '#f472b6' },
];

const venueModules = [
  { url: '/pages/venue-admin/index', emoji: '🏟️', title: '场馆管理台', desc: '场地实况 · 教练管理 · 竞赛管理', color: '#FF2D2D' },
  { url: '/pages/venue-admin/referee', emoji: '🏸', title: '裁判计分台', desc: '建对局 · 记分牌 · 实时得分', color: '#38bdf8' },
];

export default function Portal() {
  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-6">
      <View className="flex items-center gap-3 mb-4">
        <Image src={logoImg} mode="aspectFit" className="h-10 w-10" />
        <Text className="text-2xl font-extrabold italic text-white">🏸 羽球 · 小程序</Text>
      </View>
      <Text className="mt-1 block text-sm text-white/50">数据中心：feed.db + badminton.db</Text>

      {/* 用户端 */}
      <Text className="mt-6 block text-sm font-bold text-white/70">👤 用户端</Text>
      <View className="mt-2 space-y-2">
        {consumerModules.map((m) => (
          <View key={m.url} className="rounded-xl border border-white/10 bg-white/5 p-3"
            style={{ boxShadow: `inset 4px 0 0 ${m.color}` }}
            onClick={() => Taro.navigateTo({ url: m.url })}>
            <View className="flex items-center gap-2">
              <Text className="text-xl">{m.emoji}</Text>
              <View className="flex-1">
                <Text className="block text-sm font-extrabold text-white">{m.title}</Text>
                <Text className="block text-xs text-white/50">{m.desc}</Text>
              </View>
              <Text className="text-white/30">→</Text>
            </View>
          </View>
        ))}
      </View>

      {/* 场馆端 */}
      <Text className="mt-5 block text-sm font-bold text-white/70">🏟️ 场馆端</Text>
      <View className="mt-2 space-y-2">
        {venueModules.map((m) => (
          <View key={m.url} className="rounded-xl border border-white/10 bg-white/5 p-3"
            style={{ boxShadow: `inset 4px 0 0 ${m.color}` }}
            onClick={() => Taro.navigateTo({ url: m.url })}>
            <View className="flex items-center gap-2">
              <Text className="text-xl">{m.emoji}</Text>
              <View className="flex-1">
                <Text className="block text-sm font-extrabold text-white">{m.title}</Text>
                <Text className="block text-xs text-white/50">{m.desc}</Text>
              </View>
              <Text className="text-white/30">→</Text>
            </View>
          </View>
        ))}
      </View>

      <Text className="mt-8 block text-xs text-white/30 text-center">
        服务: NestJS :3000 · feed.db 26 表 · badminton.db 21 表
      </Text>
    </View>
  );
}
