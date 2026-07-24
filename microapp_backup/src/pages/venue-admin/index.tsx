
/**
 * 场馆端 · 管理台（按场馆分类）
 */
import { View, Text } from '@tarojs/components';
import { Button } from '@/components/ui/button';
import { useDidShow } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Network } from '@/network';

interface VenueGroup { venue: { id: number; name: string; price_per_hour: number; tags: string; rating: number }; courts: Array<{ id: number; no: number; status: string }>; total: number; inUse: number; free: number; }
interface Coach { id: number; name: string; level: string; specialty: string; }
interface Match { id: number; side_a: string; side_b: string; score_a: number; score_b: number; winner: string; }

const STATUS_COLOR: Record<string, string> = { '空闲': '#22E0A1', '使用中': '#FF2D2D', '已预定': '#FFD24A', '训练': '#38bdf8', '竞赛': '#c07bff' };

export default function VenueAdmin() {
  const [venues, setVenues] = useState<VenueGroup[]>([]);
  const [activeVenue, setActiveVenue] = useState(0);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  const reload = useCallback(() => {
    Network.request({ url: '/api/venue/floor-by-venue', method: 'GET' })
      .then((res) => {
        const data = (res as { data: VenueGroup[] }).data ?? [];
        setVenues(data);
        if (data.length > 0 && activeVenue === 0) setActiveVenue(data[0].venue.id);
      }).catch(() => {});
    Network.request({ url: '/api/venue/coaches', method: 'GET' }).then((res) => setCoaches((res as { data: Coach[] }).data ?? [])).catch(() => {});
    Network.request({ url: '/api/venue/matches/completed?limit=20', method: 'GET' }).then((res) => setMatches((res as { data: Match[] }).data ?? [])).catch(() => {});
  }, [activeVenue]);

  useDidShow(() => { void reload(); });

  const active = venues.find((v) => v.venue.id === activeVenue);
  const venueCoaches = activeVenue ? coaches.filter((c: any) => c.venue_id === activeVenue || c.venue_id === null) : coaches;

  const applyStatus = async (id: number, status: string) => {
    await Network.request({ url: `/api/venue/floor/${id}/status`, method: 'POST', data: { status: status === '空闲' ? '使用中' : '空闲', note: '' } });
    reload();
  };

  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">🏟️ 场馆管理台</Text>

      {/* 场馆 Tab */}
      <View className="mt-3 flex flex-wrap gap-2">
        {venues.map((v) => (
          <Text key={v.venue.id} onClick={() => setActiveVenue(v.venue.id)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${activeVenue === v.venue.id ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>
            {v.venue.name}
          </Text>
        ))}
      </View>

      {active ? (
        <View className="mt-4">
          {/* 统计 */}
          <View className="grid grid-cols-3 gap-3 mb-4">
            <View className="flex flex-col items-center rounded-xl bg-white/5 p-3">
              <Text className="text-2xl font-black text-white">{active.total}</Text>
              <Text className="text-xs text-white/50">总场地</Text>
            </View>
            <View className="flex flex-col items-center rounded-xl bg-white/5 p-3">
              <Text className="text-2xl font-black text-[#FF2D2D]">{active.inUse}</Text>
              <Text className="text-xs text-white/50">使用中</Text>
            </View>
            <View className="flex flex-col items-center rounded-xl bg-white/5 p-3">
              <Text className="text-2xl font-black text-[#22E0A1]">{active.free}</Text>
              <Text className="text-xs text-white/50">空闲</Text>
            </View>
          </View>

          {/* 场地实况 */}
          <Text className="block text-sm font-bold text-white/70 mb-2">场地实况</Text>
          <View className="flex flex-wrap gap-2">
            {active.courts.map((u) => (
              <Button key={u.id} onClick={() => applyStatus(u.id, u.status)}
                className="rounded-lg px-3 py-1.5 text-xs font-bold"
                style={{ background: `${STATUS_COLOR[u.status] ?? '#666'}22`, color: STATUS_COLOR[u.status] ?? '#666', border: `1px solid ${STATUS_COLOR[u.status] ?? '#666'}` }}>
                #{u.no} {u.status}
              </Button>
            ))}
          </View>

          {/* 教练 */}
          <Text className="block mt-4 text-sm font-bold text-white/70 mb-2">教练</Text>
          <View className="space-y-1">
            {venueCoaches.map((c) => (
              <View key={c.id} className="flex justify-between rounded bg-white/5 p-2">
                <Text className="text-sm text-white">{c.name} · {c.level}</Text>
                <Text className="text-xs text-white/50">{c.specialty}</Text>
              </View>
            ))}
          </View>

          {/* 最近对局 */}
          <Text className="block mt-4 text-sm font-bold text-white/70 mb-2">最近对局</Text>
          <View className="space-y-1">
            {matches.slice(0, 5).map((m) => (
              <View key={m.id} className="flex justify-between rounded bg-white/5 p-2">
                <Text className="text-sm text-white">{m.side_a} vs {m.side_b}</Text>
                <Text className="text-sm text-[#FF2D2D]">{m.score_a}-{m.score_b} {m.winner ? `🏆${m.winner}` : ''}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}
