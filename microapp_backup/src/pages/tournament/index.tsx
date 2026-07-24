
/**
 * 羽坛赛事页 —— 系列 + 历届赛事 + 对阵（数据库联动）
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useEffect, useState } from 'react';
import { Network } from '@/network';

interface Series { id: number; name: string; url?: string; }
interface Event { tid: number; series_id: number; series_name: string; year: number; name: string; level: string; location: string; date_start: string; date_end: string; }
interface Match { id: number; tid: number; match_date: string; project: string; round: string; player_a: string; player_b: string; games_a: number; games_b: number; sets: string; }

export default function TournamentPage() {
  const [series, setSeries] = useState<Series[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [activeSid, setActiveSid] = useState<number | null>(null);
  const [selected, setSelected] = useState<Event | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [counts, setCounts] = useState({ series: 0, events: 0, matches: 0, entries: 0 });

  // 首次加载：counts + series
  useDidShow(() => {
    Network.request({ url: '/api/tournament/counts', method: 'GET' })
      .then((res) => setCounts((res as { data: typeof counts }).data)).catch(() => {});
    Network.request({ url: '/api/tournament/series', method: 'GET' })
      .then((res) => {
        const s = (res as { data: Series[] }).data ?? [];
        setSeries(s);
        if (s.length > 0 && activeSid === null) setActiveSid(s[0].id);
      }).catch(() => {});
  });

  // activeSid 变化时加载 events
  useEffect(() => {
    if (activeSid == null) return;
    setSelected(null);
    Network.request({ url: `/api/tournament/events?series_id=${activeSid}`, method: 'GET' })
      .then((res) => setEvents((res as { data: Event[] }).data ?? [])).catch(() => setEvents([]));
  }, [activeSid]);

  // 点击赛事 → 加载对阵
  const selectEvent = async (ev: Event) => {
    setSelected(ev);
    setMatches([]);
    try {
      const res = await Network.request({ url: `/api/tournament/matches?tid=${ev.tid}`, method: 'GET' });
      setMatches((res as { data: Match[] }).data ?? []);
    } catch { setMatches([]); }
  };

  return (
    <View className="min-h-screen bg-[#0e0e10]">
      <View className="px-4 py-4 border-b border-white/10">
        <Text className="block text-xl font-extrabold italic text-white">📅 羽坛赛事</Text>
        <Text className="block text-xs text-white/40 mt-1">{counts.series} 系列 · {counts.events} 届赛事 · {counts.matches} 场对阵</Text>
      </View>
      <View className="flex">
        {/* 系列列表 */}
        <View className="w-[120px] max-h-[80vh] overflow-y-auto border-r border-white/10">
          {series.map((s) => (
            <Text key={s.id} onClick={() => setActiveSid(s.id)}
              className={`block px-3 py-2 text-xs ${activeSid === s.id ? 'bg-[#FF2D2D]/20 text-[#FF2D2D] font-bold' : 'text-white/60'}`}>
              {s.name}
            </Text>
          ))}
        </View>
        {/* 赛事列表 / 对阵详情 */}
        <View className="flex-1 p-3 overflow-y-auto max-h-[80vh]">
          {events.length === 0 ? (
            <Text className="block py-10 text-center text-xs text-white/40">加载中…</Text>
          ) : !selected ? (
            <View className="space-y-2">
              {events.map((e) => (
                <View key={e.tid} onClick={() => { void selectEvent(e); }}
                  className="rounded-lg border border-white/10 bg-white/5 p-2">
                  <Text className="block text-sm font-bold text-white">{e.name}</Text>
                  <Text className="block text-xs text-white/50">{e.level} · {e.location}</Text>
                  {e.date_start ? <Text className="block text-xs text-white/30">{e.date_start} ~ {e.date_end}</Text> : null}
                </View>
              ))}
            </View>
          ) : (
            <View>
              <Text onClick={() => setSelected(null)} className="block text-xs text-white/60 mb-2">← 返回赛事列表</Text>
              <Text className="block text-base font-bold text-white">{selected.name}</Text>
              <Text className="block text-xs text-white/50">{selected.level} · {selected.location}</Text>
              {selected.date_start ? <Text className="block text-xs text-white/30 mb-2">{selected.date_start} ~ {selected.date_end}</Text> : null}
              {matches.length === 0 ? (
                <Text className="block py-4 text-center text-xs text-white/40">暂无对阵数据</Text>
              ) : (
                <View className="mt-3 space-y-1.5">
                  {matches.map((m) => (
                    <View key={m.id} className="flex justify-between rounded bg-white/5 p-2">
                      <View>
                        <Text className="block text-xs text-white/50">{m.project} · {m.round}</Text>
                        <Text className="block text-sm font-bold text-white">{m.player_a} vs {m.player_b}</Text>
                        {m.sets ? <Text className="block text-xs text-white/30">{m.sets}</Text> : null}
                      </View>
                      <Text className="text-sm font-black text-[#FF2D2D]">{m.games_a}-{m.games_b}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
