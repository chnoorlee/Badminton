
/**
 * 羽坛赛事页 —— 系列 + 历届赛事 + 对阵
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { Network } from '@/network';

interface Series { id: number; name: string }
interface Event { tid: number; series_name: string; year: number; name: string; level: string; location: string; }
interface Match { id: number; project: string; round: string; player_a: string; player_b: string; games_a: number; games_b: number; sets: string; }

export default function TournamentPage() {
  const [series, setSeries] = useState<Series[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [activeSid, setActiveSid] = useState<number | null>(null);
  const [selected, setSelected] = useState<Event | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [counts, setCounts] = useState({ series: 0, events: 0, matches: 0 });

  useDidShow(() => {
    Network.request({ url: '/api/tournament/counts', method: 'GET' })
      .then((res) => setCounts((res as { data: typeof counts }).data)).catch(() => {});
    Network.request({ url: '/api/tournament/series', method: 'GET' })
      .then((res) => {
        const s = (res as { data: Series[] }).data ?? [];
        setSeries(s);
        if (s.length) { setActiveSid(s[0].id); }
      }).catch(() => {});
  });

  useDidShow(() => {
    if (activeSid == null) return;
    Network.request({ url: `/api/tournament/events?series_id=${activeSid}`, method: 'GET' })
      .then((res) => setEvents((res as { data: Event[] }).data ?? [])).catch(() => {});
  });

  const selectEvent = async (ev: Event) => {
    setSelected(ev);
    try {
      const res = await Network.request({ url: `/api/tournament/matches?tid=${ev.tid}`, method: 'GET' });
      setMatches((res as { data: Match[] }).data ?? []);
    } catch { setMatches([]); }
  };

  return (
    <View className="min-h-screen bg-[#0e0e10]">
      <View className="px-4 py-4 border-b border-white/10">
        <Text className="block text-xl font-extrabold italic text-white">📅 羽坛赛事</Text>
        <Text className="block text-xs text-white/40 mt-1">{counts.series} 系列 · {counts.events} 赛事</Text>
      </View>
      <View className="flex">
        <View className="w-[120px] max-h-[80vh] overflow-y-auto border-r border-white/10">
          {series.map((s) => (
            <Text key={s.id} onClick={() => { setActiveSid(s.id); setSelected(null); }}
              className={`block px-3 py-2 text-xs ${activeSid === s.id ? 'bg-[#FF2D2D]/20 text-[#FF2D2D] font-bold' : 'text-white/60'}`}>{s.name}</Text>
          ))}
        </View>
        <View className="flex-1 p-3">
          {!selected ? (
            <View className="space-y-2">
              {events.map((e) => (
                <View key={e.tid} onClick={() => { void selectEvent(e); }}
                  className="rounded-lg border border-white/10 bg-white/5 p-2">
                  <Text className="block text-sm font-bold text-white">{e.name}</Text>
                  <Text className="block text-xs text-white/50">{e.level} · {e.location}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View>
              <Text onClick={() => setSelected(null)} className="block text-xs text-white/60 mb-2">← 返回</Text>
              <Text className="block text-base font-bold text-white">{selected.name}</Text>
              <Text className="block text-xs text-white/50">{selected.level} · {selected.location}</Text>
              <View className="mt-3 space-y-1.5">
                {matches.map((m) => (
                  <View key={m.id} className="flex justify-between rounded bg-white/5 p-2">
                    <View>
                      <Text className="block text-xs text-white/50">{m.project} · {m.round}</Text>
                      <Text className="block text-sm font-bold text-white">{m.player_a} vs {m.player_b}</Text>
                    </View>
                    <Text className="text-sm font-black text-[#FF2D2D]">{m.games_a}-{m.games_b}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
