import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Network } from '@/network';

interface Series { id: number; name: string }
interface Event { tid: number; series_id?: number; series_name: string; year: number; name: string; level?: string; location?: string; date_start?: string; date_end?: string; status: '已完成' | '正在进行' | '即将开始' | '日期待定'; schedule_note?: string }
interface Match { id: number; match_date?: string; match_time?: string; court?: string; project: string; round: string; player_a: string; player_b: string; games_a: number; games_b: number; sets: string; duration?: string; status: '已完成' | '正在进行' | '即将开始' | '日期待定'; event_name?: string; series_name?: string }
interface Player { id: number; name: string; country?: string; bwf_category?: string; bwf_rank?: number; bwf_points?: number }
interface RatingDimension { label: string; score: number }
interface PlayerDetail { player: Player; matches: Match[]; dimensions: RatingDimension[]; ratingNote: string }

type Mode = 'events' | 'players';
type DetailTab = 'schedule' | 'bracket';

const statusVariant = (status: Event['status'] | Match['status']) => status === '正在进行' ? 'default' : status === '即将开始' ? 'secondary' : 'outline';

function ScoreBars({ dimensions }: { dimensions: RatingDimension[] }) {
  return <View className="grid grid-cols-2 gap-3">{dimensions.map((dimension) => <View key={dimension.label} className="flex flex-col gap-1"><View className="flex justify-between"><Text className="text-xs text-muted-foreground">{dimension.label}</Text><Text className="text-xs font-black">{dimension.score}</Text></View><View className="h-1.5 overflow-hidden rounded-full bg-muted"><View className="h-full rounded-full bg-primary" style={{ width: `${dimension.score * 10}%` }} /></View></View>)}</View>;
}

export default function TournamentPage() {
  const [mode, setMode] = useState<Mode>('events');
  const [series, setSeries] = useState<Series[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [activeSid, setActiveSid] = useState<number | null>(null);
  const [selected, setSelected] = useState<Event | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [playerQuery, setPlayerQuery] = useState('');
  const [playerDetail, setPlayerDetail] = useState<PlayerDetail | null>(null);
  const [counts, setCounts] = useState({ series: 0, events: 0, matches: 0, entries: 0 });
  const [reminders, setReminders] = useState<number[]>([]);
  const [tab, setTab] = useState<DetailTab>('schedule');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialEventId = useRef<number | null>(null);

  useLoad((params) => { initialEventId.current = params.id ? Number(params.id) : null; });

  useShareAppMessage(() => ({
    title: playerDetail ? `${playerDetail.player.name}｜赛程与六维评分` : selected ? `${selected.name}｜赛程与对阵` : '羽坛赛事｜赛程、球员与提醒',
    path: selected ? `/pages/tournament/index?id=${selected.tid}` : '/pages/tournament/index',
  }));

  const loadMatches = async (eventId: number) => {
    try {
      const response = await Network.request({ url: '/api/tournament/matches', method: 'GET', data: { tid: eventId } });
      setMatches((response as { data: Match[] }).data ?? []);
    } catch { setMatches([]); }
  };

  const openEvent = async (event: Event) => {
    setSelected(event); setTab('schedule'); setLoading(true);
    await loadMatches(event.tid);
    setLoading(false);
  };

  const loadEvents = async (seriesId: number) => {
    setLoading(true); setError('');
    try {
      const response = await Network.request({ url: '/api/tournament/events', method: 'GET', data: { series_id: seriesId } });
      setEvents((response as { data: Event[] }).data ?? []);
    } catch { setEvents([]); setError('赛事列表加载失败'); }
    finally { setLoading(false); }
  };

  const loadPlayers = async (query = playerQuery) => {
    setLoading(true);
    try {
      const response = await Network.request({ url: '/api/tournament/players', method: 'GET', data: { query: query || undefined } });
      setPlayers((response as { data: Player[] }).data ?? []);
    } catch { setPlayers([]); }
    finally { setLoading(false); }
  };

  const bootstrap = async () => {
    setLoading(true); setError('');
    try {
      const [countResponse, seriesResponse, reminderResponse, playerResponse] = await Promise.all([
        Network.request({ url: '/api/tournament/counts', method: 'GET' }),
        Network.request({ url: '/api/tournament/series', method: 'GET' }),
        Network.request({ url: '/api/tournament/reminders', method: 'GET' }),
        Network.request({ url: '/api/tournament/players', method: 'GET' }),
      ]);
      setCounts((countResponse as { data: typeof counts }).data);
      setReminders((reminderResponse as { data: number[] }).data ?? []);
      setPlayers((playerResponse as { data: Player[] }).data ?? []);
      const list = (seriesResponse as { data: Series[] }).data ?? [];
      setSeries(list);
      if (initialEventId.current) {
        const response = await Network.request({ url: `/api/tournament/event/${initialEventId.current}`, method: 'GET' });
        const event = (response as { data: Event & { matches?: Match[] } }).data;
        if (event) { setSelected(event); setMatches(event.matches ?? []); setActiveSid(event.series_id ?? null); }
        initialEventId.current = null;
      } else if (list.length) {
        const first = list.find((item) => item.id === 3) ?? list[0];
        setActiveSid(first.id);
        await loadEvents(first.id);
      }
    } catch { setError('赛事数据没有加载出来，请稍后重试'); }
    finally { setLoading(false); }
  };

  useDidShow(() => { void bootstrap(); });

  const selectedEventId = selected?.tid;
  const selectedEventStatus = selected?.status;
  useEffect(() => {
    if (!selectedEventId || selectedEventStatus !== '正在进行') return undefined;
    const timer = setInterval(() => { void loadMatches(selectedEventId); }, 15000);
    return () => clearInterval(timer);
  }, [selectedEventId, selectedEventStatus]);

  const toggleReminder = async () => {
    if (!selected) return;
    try {
      const response = await Network.request({ url: `/api/tournament/event/${selected.tid}/reminder`, method: 'POST' });
      const state = (response as { data: { enabled: boolean } }).data;
      setReminders((current) => state.enabled ? [...new Set([...current, selected.tid])] : current.filter((id) => id !== selected.tid));
      void Taro.showToast({ title: state.enabled ? '已开启提醒' : '已关闭提醒', icon: 'success' });
    } catch { void Taro.showToast({ title: '提醒设置失败', icon: 'none' }); }
  };

  const openPlayer = async (player: Player) => {
    setLoading(true);
    try {
      const response = await Network.request({ url: `/api/tournament/player/${encodeURIComponent(player.name)}`, method: 'GET' });
      setPlayerDetail((response as { data: PlayerDetail }).data);
    } catch { void Taro.showToast({ title: '球员资料加载失败', icon: 'none' }); }
    finally { setLoading(false); }
  };

  if (playerDetail) {
    return (
      <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
        <Button variant="ghost" size="sm" onClick={() => setPlayerDetail(null)}><Text>← 返回球员列表</Text></Button>
        <Card className="mt-3"><CardHeader><View className="flex items-start justify-between gap-3"><View><Badge variant="secondary">{playerDetail.player.country || '国家/地区待核验'}</Badge><CardTitle className="mt-2 text-2xl font-black">{playerDetail.player.name}</CardTitle><CardDescription>{playerDetail.player.bwf_category || '职业球员'}{playerDetail.player.bwf_rank ? ` · BWF #${playerDetail.player.bwf_rank}` : ''}</CardDescription></View><Badge>{playerDetail.player.bwf_points || 0} 分</Badge></View></CardHeader></Card>
        <Card className="mt-4"><CardHeader><CardTitle className="font-black">球员六维评分</CardTitle><CardDescription>{playerDetail.ratingNote}</CardDescription></CardHeader><CardContent><ScoreBars dimensions={playerDetail.dimensions} /></CardContent></Card>
        <View className="mt-4 flex flex-col gap-3"><Text className="text-sm font-black">个人赛程</Text>{playerDetail.matches.map((match) => <Card key={match.id} size="sm"><CardHeader><View className="flex items-start justify-between gap-3"><View className="min-w-0 flex-1"><Badge variant={statusVariant(match.status)}>{match.status}</Badge><CardTitle className="mt-2 font-bold">{match.event_name || match.series_name}</CardTitle><CardDescription>{match.match_date || '日期待定'} {match.match_time || ''} · {match.round}</CardDescription></View><Text className="text-lg font-black">{match.games_a}-{match.games_b}</Text></View></CardHeader><CardContent><Text className="text-sm">{match.player_a} VS {match.player_b}</Text></CardContent></Card>)}</View>
        {!playerDetail.matches.length ? <Empty className="mt-4"><EmptyHeader><EmptyMedia variant="icon"><Text>📅</Text></EmptyMedia><EmptyTitle><Text>暂无可核验赛程</Text></EmptyTitle><EmptyDescription><Text>赛事源发布对阵后会自动同步。</Text></EmptyDescription></EmptyHeader></Empty> : null}
      </View>
    );
  }

  if (selected) {
    const reminderOn = reminders.includes(selected.tid);
    const rounds = [...new Set(matches.map((match) => match.round || '赛程'))];
    return (
      <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
        <Button variant="ghost" size="sm" onClick={() => { setSelected(null); setMatches([]); }}><Text>← 返回赛事列表</Text></Button>
        <Card className="mt-3"><CardHeader><View className="flex items-start justify-between gap-3"><View className="min-w-0 flex-1"><View className="flex gap-2"><Badge variant="secondary">{selected.series_name}</Badge><Badge variant={statusVariant(selected.status)}>{selected.status}</Badge></View><CardTitle className="mt-2 text-xl font-black leading-7">{selected.name}</CardTitle><CardDescription>{selected.level || `${selected.year} 赛季`} · {selected.location || '国际赛事'}</CardDescription></View><Button size="sm" variant={reminderOn ? 'default' : 'outline'} onClick={() => void toggleReminder()}><Text>{reminderOn ? '已提醒' : '开赛提醒'}</Text></Button></View></CardHeader><CardContent className="flex flex-wrap gap-2"><Badge variant="outline">{matches.length} 场对阵</Badge>{selected.date_start ? <Badge variant="outline">{selected.date_start}</Badge> : <Badge variant="outline">{selected.schedule_note || '日期待定'}</Badge>}</CardContent></Card>
        <ToggleGroup value={tab} onValueChange={(value) => value && setTab(value as DetailTab)} variant="outline" spacing={2} className="mt-4 grid w-full grid-cols-2"><ToggleGroupItem value="schedule"><Text>时间赛程</Text></ToggleGroupItem><ToggleGroupItem value="bracket"><Text>对阵签表</Text></ToggleGroupItem></ToggleGroup>
        {tab === 'schedule' ? <View className="mt-4 flex flex-col gap-2">{matches.map((match) => <Card key={match.id} size="sm"><CardHeader><View className="flex items-start justify-between gap-3"><View className="min-w-0 flex-1"><View className="flex gap-2"><Badge variant={statusVariant(match.status)}>{match.status}</Badge><Badge variant="secondary">{match.project || '比赛'}</Badge></View><CardTitle className="mt-2 text-sm font-bold">{match.player_a}</CardTitle><CardTitle className="mt-1 text-sm font-bold">{match.player_b}</CardTitle></View><View className="items-end"><Text className="block text-lg font-black text-primary">{match.games_a}-{match.games_b}</Text><Text className="block text-xs text-muted-foreground">{match.match_date || ''} {match.match_time || match.duration || ''}</Text></View></View></CardHeader>{match.sets ? <CardFooter><Text className="text-xs text-muted-foreground">局分 {match.sets}</Text></CardFooter> : null}</Card>)}</View> : <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex min-w-max items-start gap-3 pb-3">{rounds.map((round) => <View key={round} className="w-60 shrink-0"><Text className="mb-2 block text-sm font-black">{round}</Text><View className="flex flex-col gap-2">{matches.filter((match) => (match.round || '赛程') === round).map((match) => <Card key={match.id} size="sm"><CardHeader><CardTitle className="truncate text-xs font-bold">{match.player_a}</CardTitle><Text className="text-xs text-muted-foreground">VS</Text><CardTitle className="truncate text-xs font-bold">{match.player_b}</CardTitle></CardHeader></Card>)}</View></View>)}</View></ScrollView>}
        {!loading && !matches.length ? <Empty className="mt-4"><EmptyHeader><EmptyMedia variant="icon"><Text>🏆</Text></EmptyMedia><EmptyTitle><Text>暂无对阵数据</Text></EmptyTitle><EmptyDescription><Text>赛程发布后会自动同步。</Text></EmptyDescription></EmptyHeader></Empty> : null}
        <View className="mt-4 grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => void Taro.navigateTo({ url: '/pages/community/index?section=%E8%B5%9B%E4%BA%8B%E8%AE%A8%E8%AE%BA' })}><Text>赛事评价</Text></Button><Button onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享赛事</Text></Button></View>
      </View>
    );
  }

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
      <View className="flex items-end justify-between"><View><Text className="block text-xl font-black">羽坛赛事</Text><Text className="mt-0.5 block text-xs text-muted-foreground">按时间看赛程，也能追踪单个球员</Text></View><Badge variant="secondary">{counts.events} 场赛事</Badge></View>
      <ToggleGroup value={mode} onValueChange={(value) => value && setMode(value as Mode)} variant="outline" spacing={2} className="mt-4 grid w-full grid-cols-2"><ToggleGroupItem value="events"><Text>赛事赛程</Text></ToggleGroupItem><ToggleGroupItem value="players"><Text>球员 / 国家队</Text></ToggleGroupItem></ToggleGroup>
      {mode === 'events' ? <View><ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1">{series.slice(0, 40).map((item) => <Badge key={item.id} variant={activeSid === item.id ? 'default' : 'secondary'} onClick={() => { setActiveSid(item.id); void loadEvents(item.id); }}>{item.name}</Badge>)}</View></ScrollView><View className="mt-4 flex flex-col gap-3">{events.map((event) => <Card key={event.tid} onClick={() => void openEvent(event)} hoverClass="scale-[0.99] opacity-90"><CardHeader><View className="flex items-start justify-between gap-3"><View className="min-w-0 flex-1"><View className="flex gap-2"><Badge variant={statusVariant(event.status)}>{event.status}</Badge>{reminders.includes(event.tid) ? <Badge>已提醒</Badge> : null}</View><CardTitle className="mt-2 font-black">{event.name}</CardTitle><CardDescription>{event.date_start || event.schedule_note || `${event.year} 赛季`} · {event.location || event.series_name}</CardDescription></View><Text className="text-muted-foreground">→</Text></View></CardHeader></Card>)}</View></View> : <View><View className="mt-4 flex gap-2"><Input value={playerQuery} onInput={(event) => setPlayerQuery(event.detail.value)} onConfirm={() => void loadPlayers()} confirmType="search" placeholder="搜球员或国家/地区" className="flex-1" /><Button size="lg" onClick={() => void loadPlayers()}><Text>搜索</Text></Button></View><View className="mt-4 flex flex-col gap-3">{players.map((player) => <Card key={player.id} size="sm" onClick={() => void openPlayer(player)} hoverClass="scale-[0.99] opacity-90"><CardHeader><View className="flex items-center justify-between gap-3"><View><CardTitle className="font-black">{player.name}</CardTitle><CardDescription>{player.country || '国家/地区待核验'} · {player.bwf_category || '职业项目'}</CardDescription></View><View className="items-end">{player.bwf_rank ? <Badge>BWF #{player.bwf_rank}</Badge> : <Badge variant="outline">暂无排名</Badge>}<Text className="mt-1 block text-right text-xs text-muted-foreground">六维评分 →</Text></View></View></CardHeader></Card>)}</View></View>}
      {loading ? <View className="mt-4 flex flex-col gap-2"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></View> : null}
      {!loading && error ? <Card className="mt-4"><CardHeader><CardTitle>赛事加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void bootstrap()}><Text>重新加载</Text></Button></CardHeader></Card> : null}
    </View>
  );
}
