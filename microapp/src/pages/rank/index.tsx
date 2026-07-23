
/**
 * 天梯榜页 —— 业余 Elo + 职业 BWF 双轨
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { Network } from '@/network';

interface Player { id: number; name: string; player_type: string; elo: number; match_count: number; win_count: number; play_style: string; country?: string; bwf_rank?: number; }

export default function RankPage() {
  const [tab, setTab] = useState<'amateur' | 'pro'>('amateur');
  const [players, setPlayers] = useState<Player[]>([]);

  const load = async (kind: string) => {
    try {
      const res = await Network.request({ url: `/api/rank/players?kind=${kind}`, method: 'GET' });
      setPlayers((res as { data: Player[] }).data ?? []);
    } catch { setPlayers([]); }
  };

  useDidShow(() => { void load(tab); });

  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">🏆 天梯榜</Text>
      <View className="mt-3 flex gap-3">
        <Text onClick={() => { setTab('amateur'); void load('amateur'); }}
          className={`text-sm font-bold ${tab === 'amateur' ? 'text-[#FF2D2D]' : 'text-white/50'}`}>业余 Elo</Text>
        <Text onClick={() => { setTab('pro'); void load('pro'); }}
          className={`text-sm font-bold ${tab === 'pro' ? 'text-[#FF2D2D]' : 'text-white/50'}`}>职业 BWF</Text>
      </View>
      <View className="mt-3 space-y-2">
        {players.map((p, i) => (
          <View key={p.id} className="flex items-center rounded-lg border border-white/10 bg-white/5 p-3">
            <Text className="text-lg font-black text-white/30 w-8">#{i + 1}</Text>
            <View className="flex-1">
              <View className="flex items-center gap-2">
                <Text className="text-sm font-bold text-white">{p.name}</Text>
                {p.country ? <Text className="text-xs text-white/40">{p.country}</Text> : null}
                {p.bwf_rank ? <Text className="text-xs text-[#FFD24A]">BWF #{p.bwf_rank}</Text> : null}
              </View>
              <Text className="text-xs text-white/50">{p.play_style} · {p.match_count}场 {p.win_count}胜</Text>
            </View>
            <Text className="text-xl font-black text-[#FF2D2D]">{p.elo}</Text>
          </View>
        ))}
        {!players.length && <Text className="block py-10 text-center text-sm text-white/40">暂无排名数据</Text>}
      </View>
    </View>
  );
}
