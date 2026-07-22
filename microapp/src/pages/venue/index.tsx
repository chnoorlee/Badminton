
/**
 * 场馆约球页 —— 附近球馆列表 + 推荐排序
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Network } from '@/network';

interface Court { id: number; name: string; distance_km: number; price_per_hour: number; rating: number; tags: string; open_slot: string; avg_rank: number; recommendScore?: number; }

export default function VenuePage() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [sort, setSort] = useState('recommend');

  const load = useCallback(async () => {
    try {
      const res = await Network.request({ url: '/api/venue/courts/recommend', method: 'GET' });
      setCourts((res as { data: Court[] }).data ?? []);
    } catch { setCourts([]); }
  }, []);

  useDidShow(() => { void load(); });

  const sorted = [...courts].sort((a, b) => {
    if (sort === 'price') return a.price_per_hour - b.price_per_hour;
    if (sort === 'distance') return a.distance_km - b.distance_km;
    return (b.recommendScore ?? 0) - (a.recommendScore ?? 0);
  });

  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">📍 场馆约球</Text>
      <View className="mt-3 flex gap-2">
        {['recommend', 'distance', 'price'].map((s) => (
          <Text key={s} onClick={() => setSort(s)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${sort === s ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>
            {s === 'recommend' ? '推荐' : s === 'distance' ? '距离近' : '价格低'}
          </Text>
        ))}
      </View>
      <View className="mt-4 space-y-3">
        {sorted.map((c) => (
          <View key={c.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <View className="flex justify-between items-start">
              <View>
                <Text className="block text-base font-bold text-white">{c.name}</Text>
                <Text className="block text-xs text-white/50 mt-1">{c.tags}</Text>
              </View>
              <Text className="text-xl font-black text-[#FF2D2D]">¥{c.price_per_hour}/h</Text>
            </View>
            <View className="flex gap-3 mt-3">
              <Text className="text-xs text-white/60">{c.distance_km}km</Text>
              <Text className="text-xs text-[#FFD24A]">⭐ {c.rating}</Text>
              <Text className="text-xs text-white/60">Rank {c.avg_rank}</Text>
              <Text className="text-xs text-[#22e0a1]">{c.open_slot}</Text>
            </View>
          </View>
        ))}
        {!courts.length && <Text className="block py-10 text-center text-sm text-white/40">暂无场馆数据</Text>}
      </View>
    </View>
  );
}
