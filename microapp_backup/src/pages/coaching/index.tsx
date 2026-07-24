
/**
 * 教学页 —— 分类筛选 + 视频列表
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Network } from '@/network';

interface Taxonomy { categories: string[]; levels: string[]; counts: Record<string, number> }
interface Video { id: number; title: string; category: string; level: string; coach: string; duration_s: number; tags: string; }

export default function CoachingPage() {
  const [tax, setTax] = useState<Taxonomy | null>(null);
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [videos, setVideos] = useState<Video[]>([]);

  useDidShow(() => {
    Network.request({ url: '/api/coaching/taxonomy', method: 'GET' })
      .then((res) => setTax((res as { data: Taxonomy }).data)).catch(() => {});
  });

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (level) params.set('level', level);
    const qs = params.toString();
    try {
      const res = await Network.request({ url: `/api/coaching/videos${qs ? '?' + qs : ''}`, method: 'GET' });
      setVideos((res as { data: Video[] }).data ?? []);
    } catch { setVideos([]); }
  }, [category, level]);

  useDidShow(() => { void load(); });

  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">🎓 羽球教学</Text>
      <View className="mt-3 flex flex-wrap gap-1.5">
        <Text onClick={() => setCategory('')} className={`rounded-full px-3 py-1 text-xs font-bold ${!category ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>全部</Text>
        {(tax?.categories ?? []).map((c) => (
          <Text key={c} onClick={() => setCategory(c)} className={`rounded-full px-3 py-1 text-xs font-bold ${category === c ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>{c}</Text>
        ))}
      </View>
      <View className="mt-2 flex flex-wrap gap-1.5">
        <Text onClick={() => setLevel('')} className={`rounded-full px-3 py-1 text-xs font-bold ${!level ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>全部难度</Text>
        {(tax?.levels ?? []).map((l) => (
          <Text key={l} onClick={() => setLevel(l)} className={`rounded-full px-3 py-1 text-xs font-bold ${level === l ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>{l}</Text>
        ))}
      </View>
      <View className="mt-4 space-y-2">
        {videos.map((v) => (
          <View key={v.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
            <Text className="block text-sm font-bold text-white">{v.title}</Text>
            <View className="flex gap-2 mt-1">
              <Text className="text-xs text-white/50">{v.coach}</Text>
              <Text className="text-xs text-white/50">{v.category} · {v.level}</Text>
              <Text className="text-xs text-white/40">{v.duration_s}s</Text>
            </View>
          </View>
        ))}
        {!videos.length && <Text className="block py-10 text-center text-sm text-white/40">暂无教学视频</Text>}
      </View>
    </View>
  );
}
