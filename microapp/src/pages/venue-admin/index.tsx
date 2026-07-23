
/**
 * 场馆端 · 管理台概览
 */
import { View, Text } from '@tarojs/components';
import { Button } from '@/components/ui/button';
import { useDidShow } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Network } from '@/network';

interface CourtUnit { id: number; no: number; status: string; note: string; }
interface Coach { id: number; name: string; level: string; specialty: string; status: string; }
interface Competition { id: number; name: string; category: string; status: string; registered: number; }
interface Match { id: number; side_a: string; side_b: string; score_a: number; score_b: number; winner: string; }

export default function VenueAdmin() {
  const [floor, setFloor] = useState<CourtUnit[]>([]);
  const [summary, setSummary] = useState({ total: 0, in_use: 0, free: 0 });
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [comps, setComps] = useState<Competition[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  const colorOf = (status: string) => {
    const map: Record<string, string> = { '空闲': '#22E0A1', '使用中': '#FF2D2D', '已预定': '#FFD24A', '训练': '#38bdf8', '竞赛': '#c07bff' };
    return map[status] ?? '#666';
  };

  const reload = useCallback(() => {
    Network.request({ url: '/api/venue/floor', method: 'GET' }).then((res) => setFloor((res as { data: CourtUnit[] }).data ?? [])).catch(() => {});
    Network.request({ url: '/api/venue/summary', method: 'GET' }).then((res) => setSummary((res as { data: typeof summary }).data)).catch(() => {});
    Network.request({ url: '/api/venue/coaches', method: 'GET' }).then((res) => setCoaches((res as { data: Coach[] }).data ?? [])).catch(() => {});
    Network.request({ url: '/api/venue/competitions', method: 'GET' }).then((res) => setComps((res as { data: Competition[] }).data ?? [])).catch(() => {});
    Network.request({ url: '/api/venue/matches/completed?limit=20', method: 'GET' }).then((res) => setMatches((res as { data: Match[] }).data ?? [])).catch(() => {});
  }, []);

  useDidShow(() => { void reload(); });

  const applyStatus = async (id: number, status: string) => {
    await Network.request({ url: `/api/venue/floor/${id}/status`, method: 'POST', data: { status, note: '' } });
    reload();
  };

  return (
    <View className="min-h-screen bg-[#0f0f12] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">🏟️ 星跃羽毛球中心 · 管理台</Text>
      <View className="mt-3 grid grid-cols-3 gap-3">
        <View className="flex flex-col items-center rounded-xl bg-white/5 p-3">
          <Text className="text-2xl font-black text-white">{summary.total}</Text>
          <Text className="text-xs text-white/50">总场地</Text>
        </View>
        <View className="flex flex-col items-center rounded-xl bg-white/5 p-3">
          <Text className="text-2xl font-black text-[#FF2D2D]">{summary.in_use}</Text>
          <Text className="text-xs text-white/50">使用中</Text>
        </View>
        <View className="flex flex-col items-center rounded-xl bg-white/5 p-3">
          <Text className="text-2xl font-black text-[#22E0A1]">{summary.free}</Text>
          <Text className="text-xs text-white/50">空闲</Text>
        </View>
      </View>

      <Text className="block mt-4 text-sm font-bold text-white/70">场地实况</Text>
      <View className="mt-2 flex flex-wrap gap-2">
        {floor.map((u) => (
          <Button key={u.id} onClick={() => applyStatus(u.id, u.status === '空闲' ? '使用中' : '空闲')}
            className="rounded-lg px-4 py-2 text-xs font-bold"
            style={{ background: `${colorOf(u.status)}22`, color: colorOf(u.status), border: `1px solid ${colorOf(u.status)}` }}>
            #{u.no} {u.status}
          </Button>
        ))}
      </View>

      <Text className="block mt-4 text-sm font-bold text-white/70">教练</Text>
      <View className="mt-2 space-y-1">
        {coaches.map((c) => (
          <View key={c.id} className="flex justify-between rounded bg-white/5 p-2">
            <Text className="text-sm text-white">{c.name} · {c.level}</Text>
            <Text className="text-xs text-white/50">{c.specialty}</Text>
          </View>
        ))}
      </View>

      <Text className="block mt-4 text-sm font-bold text-white/70">竞赛</Text>
      <View className="mt-2 space-y-1">
        {comps.map((c) => (
          <View key={c.id} className="flex justify-between rounded bg-white/5 p-2">
            <Text className="text-sm text-white">{c.name} · {c.category}</Text>
            <Text className="text-xs text-white/50">{c.status} · {c.registered}人报名</Text>
          </View>
        ))}
      </View>

      <Text className="block mt-4 text-sm font-bold text-white/70">最近对局</Text>
      <View className="mt-2 space-y-1">
        {matches.slice(0, 5).map((m) => (
          <View key={m.id} className="flex justify-between rounded bg-white/5 p-2">
            <Text className="text-sm text-white">{m.side_a} vs {m.side_b}</Text>
            <Text className="text-sm text-[#FF2D2D]">{m.score_a}-{m.score_b} {m.winner ? `🏆${m.winner}` : ''}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
