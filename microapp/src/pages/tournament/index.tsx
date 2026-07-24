import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

interface Series { id: number; name: string }
interface Event { tid: number; series_id?: number; series_name: string; year: number; name: string; level?: string; location?: string; date_start?: string; date_end?: string }
interface Match { id: number; match_date?: string; match_time?: string; court?: string; project: string; round: string; player_a: string; player_b: string; games_a: number; games_b: number; sets: string; duration?: string }

type DetailTab = 'schedule' | 'bracket';

export default function TournamentPage() {
  const [series, setSeries] = useState<Series[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [activeSid, setActiveSid] = useState<number | null>(null);
  const [selected, setSelected] = useState<Event | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [counts, setCounts] = useState({ series: 0, events: 0, matches: 0, entries: 0 });
  const [reminders, setReminders] = useState<number[]>([]);
  const [tab, setTab] = useState<DetailTab>('schedule');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialEventId = useRef<number | null>(null);

  useLoad((params) => { initialEventId.current = params.id ? Number(params.id) : null; });

  useShareAppMessage(() => ({
    title: selected ? `${selected.name}｜赛程与对阵` : '羽球门户｜全球羽坛赛事',
    path: selected ? `/pages/tournament/index?id=${selected.tid}` : '/pages/tournament/index',
  }));

  const loadMatches = async (eventId: number) => {
    try {
      const response = await Network.request({ url: '/api/tournament/matches', method: 'GET', data: { tid: eventId } });
      setMatches((response as { data: Match[] }).data ?? []);
    } catch {
      setMatches([]);
    }
  };

  const openEvent = async (event: Event) => {
    setSelected(event);
    setTab('schedule');
    setLoading(true);
    await loadMatches(event.tid);
    setLoading(false);
  };

  const loadEvents = async (seriesId: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await Network.request({ url: '/api/tournament/events', method: 'GET', data: { series_id: seriesId } });
      setEvents((response as { data: Event[] }).data ?? []);
    } catch {
      setEvents([]);
      setError('赛事列表加载失败');
    } finally {
      setLoading(false);
    }
  };

  const bootstrap = async () => {
    setLoading(true);
    setError('');
    try {
      const [countResponse, seriesResponse, reminderResponse] = await Promise.all([
        Network.request({ url: '/api/tournament/counts', method: 'GET' }),
        Network.request({ url: '/api/tournament/series', method: 'GET' }),
        Network.request({ url: '/api/tournament/reminders', method: 'GET', data: { user_id: 'local-user' } }),
      ]);
      setCounts((countResponse as { data: typeof counts }).data);
      setReminders((reminderResponse as { data: number[] }).data ?? []);
      const list = (seriesResponse as { data: Series[] }).data ?? [];
      setSeries(list);
      if (initialEventId.current) {
        const response = await Network.request({ url: `/api/tournament/event/${initialEventId.current}`, method: 'GET' });
        const event = (response as { data: Event & { matches?: Match[] } }).data;
        if (event) {
          setSelected(event);
          setMatches(event.matches ?? []);
          setActiveSid(event.series_id ?? null);
        }
        initialEventId.current = null;
      } else if (list.length) {
        const first = list.find((item) => item.id === 3) ?? list[0];
        setActiveSid(first.id);
        await loadEvents(first.id);
      }
    } catch {
      setError('赛事数据没有加载出来，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useDidShow(() => { void bootstrap(); });

  useEffect(() => {
    if (!selected) return undefined;
    const timer = setInterval(() => { void loadMatches(selected.tid); }, 15000);
    return () => clearInterval(timer);
  }, [selected?.tid]);

  const toggleReminder = async () => {
    if (!selected) return;
    try {
      const response = await Network.request({
        url: `/api/tournament/event/${selected.tid}/reminder`,
        method: 'POST',
        data: { user_id: 'local-user' },
      });
      const state = (response as { data: { enabled: boolean } }).data;
      setReminders((current) => state.enabled
        ? [...new Set([...current, selected.tid])]
        : current.filter((id) => id !== selected.tid));
      void Taro.showToast({ title: state.enabled ? '已开启提醒' : '已关闭提醒', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '提醒设置失败', icon: 'none' });
    }
  };

  const rounds = [...new Set(matches.map((match) => match.round || '赛程'))];

  if (selected) {
    const reminderOn = reminders.includes(selected.tid);
    return (
      <View className="dark min-h-screen bg-background px-4 py-4 text-foreground">
        <Button variant="ghost" size="sm" onClick={() => { setSelected(null); setMatches([]); }}><Text>← 返回赛事列表</Text></Button>
        <Card className="mt-3">
          <CardHeader>
            <View className="flex items-start justify-between gap-3"><View className="flex-1"><Badge variant="secondary">{selected.series_name}</Badge><CardTitle className="mt-2 text-xl font-black leading-7">{selected.name}</CardTitle><CardDescription className="mt-1">{selected.level || `${selected.year} 赛季`} · {selected.location || '国际赛事'}</CardDescription></View><Button size="sm" variant={reminderOn ? 'default' : 'outline'} onClick={() => void toggleReminder()}><Text>{reminderOn ? '已提醒' : '开赛提醒'}</Text></Button></View>
          </CardHeader>
          <CardContent className="flex gap-2"><Badge variant="outline">{matches.length} 场对阵</Badge><Badge variant="outline">15 秒刷新</Badge>{selected.date_start ? <Badge variant="outline">{selected.date_start}</Badge> : null}</CardContent>
        </Card>

        <View className="mt-4 grid grid-cols-2 gap-2"><Button variant={tab === 'schedule' ? 'default' : 'secondary'} onClick={() => setTab('schedule')}><Text>赛程比分</Text></Button><Button variant={tab === 'bracket' ? 'default' : 'secondary'} onClick={() => setTab('bracket')}><Text>对阵签表</Text></Button></View>

        {tab === 'schedule' ? (
          <View className="mt-4 flex flex-col gap-2">
            {matches.map((match) => (
              <Card key={match.id} size="sm">
                <CardHeader><View className="flex items-start justify-between gap-3"><View className="min-w-0 flex-1"><View className="flex gap-2"><Badge variant="secondary">{match.project || '比赛'}</Badge><Text className="text-xs text-muted-foreground">{match.round}</Text></View><CardTitle className="mt-2 text-sm font-bold">{match.player_a}</CardTitle><CardTitle className="mt-1 text-sm font-bold">{match.player_b}</CardTitle></View><View className="items-end"><Text className="block text-lg font-black text-primary">{match.games_a}-{match.games_b}</Text><Text className="block text-[10px] text-muted-foreground">{match.match_time || match.duration || '完赛'}</Text></View></View></CardHeader>
                {match.sets ? <CardFooter><Text className="text-xs text-muted-foreground">局分 {match.sets}</Text></CardFooter> : null}
              </Card>
            ))}
          </View>
        ) : (
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap">
            <View className="flex min-w-max items-start gap-3 pb-3">
              {rounds.map((round) => (
                <View key={round} className="w-60 shrink-0"><Text className="mb-2 block text-sm font-black">{round}</Text><View className="flex flex-col gap-2">{matches.filter((match) => (match.round || '赛程') === round).map((match) => <Card key={match.id} size="sm"><CardHeader><CardTitle className="truncate text-xs font-bold">{match.player_a}</CardTitle><Text className="text-[10px] text-muted-foreground">VS</Text><CardTitle className="truncate text-xs font-bold">{match.player_b}</CardTitle></CardHeader></Card>)}</View></View>
              ))}
            </View>
          </ScrollView>
        )}

        {loading ? <View className="mt-4 flex flex-col gap-2"><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></View> : null}
        {!loading && !matches.length ? <Card className="mt-4"><CardHeader><CardTitle>暂无对阵数据</CardTitle><CardDescription>赛程发布后会自动同步到这里。</CardDescription></CardHeader></Card> : null}
        <Button className="mt-4 w-full" variant="outline" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享赛事</Text></Button>
      </View>
    );
  }

  return (
    <View className="dark min-h-screen bg-background px-4 py-4 text-foreground">
      <View className="flex items-end justify-between"><View><Text className="block text-xl font-black">羽坛赛事</Text><Text className="mt-0.5 block text-xs text-muted-foreground">赛历、签表、比分与开赛提醒</Text></View><Badge variant="secondary">{counts.events} 场赛事</Badge></View>
      <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1">{series.slice(0, 40).map((item) => <Badge key={item.id} variant={activeSid === item.id ? 'default' : 'secondary'} onClick={() => { setActiveSid(item.id); void loadEvents(item.id); }}>{item.name}</Badge>)}</View></ScrollView>
      <View className="mt-4 flex flex-col gap-3">
        {events.map((event) => (
          <Card key={event.tid} onClick={() => void openEvent(event)} hoverClass="scale-[0.99] opacity-90">
            <CardHeader><View className="flex items-start justify-between gap-3"><View className="min-w-0 flex-1"><CardTitle className="font-black">{event.name}</CardTitle><CardDescription className="mt-1">{event.level || event.series_name} · {event.location || `${event.year} 赛季`}</CardDescription></View>{reminders.includes(event.tid) ? <Badge>已提醒</Badge> : <Text className="text-muted-foreground">→</Text>}</View></CardHeader>
          </Card>
        ))}
        {loading ? <><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></> : null}
        {!loading && error ? <Card><CardHeader><CardTitle>赛事加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void bootstrap()}><Text>重新加载</Text></Button></CardHeader></Card> : null}
        {!loading && !error && !events.length ? <Card><CardHeader><CardTitle>暂无赛事</CardTitle><CardDescription>切换赛事系列查看其他赛程。</CardDescription></CardHeader></Card> : null}
      </View>
    </View>
  );
}
