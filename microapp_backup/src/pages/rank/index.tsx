
/**
 * 天梯榜页 —— 个人ELO + 业余榜/Pro榜切换
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { Network } from '@/network';

interface Player { id: number; name: string; player_type: string; elo: number; match_count: number; win_count: number; play_style: string; country?: string; bwf_rank?: number; bwf_points?: number; }

export default function RankPage() {
  const [tab, setTab] = useState<'amateur' | 'pro'>('amateur');
  const [amateurs, setAmateurs] = useState<Player[]>([]);
  const [pros, setPros] = useState<Player[]>([]);

  useDidShow(() => {
    Network.request({ url: '/api/rank/players?kind=amateur', method: 'GET' })
      .then((res) => setAmateurs(((res as { data: Player[] }).data ?? []).slice(0, 20))).catch(() => {});
    Network.request({ url: '/api/rank/players?kind=pro', method: 'GET' })
      .then((res) => setPros((res as { data: Player[] }).data ?? [])).catch(() => {});
  });

  const isAmateur = tab === 'amateur';
  const accentColor = isAmateur ? '#FF2D2D' : '#FFD24A';
  const accentBg = isAmateur ? 'rgba(255,45,45,0.1)' : 'rgba(255,212,74,0.1)';

  return (
    <View className="min-h-screen bg-[#0f0f12]">
      {/* 个人ELO卡片 */}
      <View className="mx-4 mt-4 rounded-2xl p-5 border" style={{ background: `linear-gradient(135deg, ${isAmateur ? '#1a1a2e' : '#1a1a20'}, ${isAmateur ? '#16213e' : '#1a1a15'})`, borderColor: `${accentColor}33` }}>
        <Text className="block text-xs text-white/50 mb-1">我的 ELO 积分</Text>
        <View className="flex items-end gap-3">
          <Text className="text-5xl font-black" style={{ color: accentColor }}>1200</Text>
          <View className="mb-1">
            <Text className="block text-xs" style={{ color: accentColor }}>业余选手</Text>
            <Text className="block text-xs text-white/40">排名 #108</Text>
          </View>
        </View>
        <View className="mt-3 flex gap-4">
          <View className="flex-1 rounded-lg bg-white/5 p-2 text-center">
            <Text className="block text-lg font-bold text-white">42</Text>
            <Text className="block text-xs text-white/40">场次</Text>
          </View>
          <View className="flex-1 rounded-lg bg-white/5 p-2 text-center">
            <Text className="block text-lg font-bold text-[#22E0A1]">28</Text>
            <Text className="block text-xs text-white/40">胜场</Text>
          </View>
          <View className="flex-1 rounded-lg bg-white/5 p-2 text-center">
            <Text className="block text-lg font-bold text-white">66.7%</Text>
            <Text className="block text-xs text-white/40">胜率</Text>
          </View>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="mx-4 mt-5 flex rounded-xl p-1" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <View onClick={() => setTab('amateur')}
          className="flex-1 rounded-lg py-2 text-center text-sm font-bold"
          style={{ background: isAmateur ? accentBg : 'transparent', color: isAmateur ? accentColor : 'rgba(255,255,255,0.4)' }}>
          🏆 业余 Elo
        </View>
        <View onClick={() => setTab('pro')}
          className="flex-1 rounded-lg py-2 text-center text-sm font-bold"
          style={{ background: !isAmateur ? accentBg : 'transparent', color: !isAmateur ? accentColor : 'rgba(255,255,255,0.4)' }}>
          🌍 职业 BWF
        </View>
      </View>

      {/* 列表 */}
      <View className="mx-4 mt-3 mb-6 space-y-1">
        {isAmateur ? (
          amateurs.map((p, i) => (
            <View key={p.id} className="flex items-center rounded-lg bg-white/5 p-2.5">
              <Text className="text-base font-black w-7" style={{ color: i < 3 ? ['#FFD24A','#C0C0C0','#CD7F32'][i] : 'rgba(255,255,255,0.3)' }}>#{i + 1}</Text>
              <View className="flex-1 ml-2">
                <Text className="block text-sm font-bold text-white">{p.name}</Text>
                <Text className="block text-xs text-white/50">{p.play_style ?? '未知'} · {p.match_count}场 {p.win_count}胜</Text>
              </View>
              <Text className="text-lg font-black" style={{ color: '#FF2D2D' }}>{p.elo}</Text>
            </View>
          ))
        ) : (
          pros.map((p) => (
            <View key={p.id} className="flex items-center rounded-lg bg-white/5 p-2.5">
              <Text className="text-base font-black w-7" style={{ color: '#FFD24A' }}>#{p.bwf_rank ?? '?'}</Text>
              <View className="flex-1 ml-2">
                <View className="flex items-center gap-2">
                  <Text className="block text-sm font-bold text-white">{p.name}</Text>
                  <Text className="text-xs" style={{ color: '#FFD24A' }}>{p.country ?? ''}</Text>
                </View>
                <Text className="block text-xs text-white/50">BWF {p.bwf_points?.toLocaleString() ?? '0'} pts</Text>
              </View>
              <Text className="text-base font-black" style={{ color: '#FFD24A' }}>{p.elo}</Text>
            </View>
          ))
        )}
        {((isAmateur && !amateurs.length) || (!isAmateur && !pros.length)) ? (
          <Text className="block py-10 text-center text-sm text-white/40">暂无数据</Text>
        ) : null}
      </View>
    </View>
  );
}
