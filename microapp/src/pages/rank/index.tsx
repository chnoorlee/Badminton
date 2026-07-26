import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

interface Player {
  id: number;
  name: string;
  player_type: 'amateur' | 'pro';
  elo: number;
  match_count: number;
  win_count: number;
  play_style: string;
  country?: string;
  bwf_rank?: number;
  bwf_points?: number;
  bwf_category?: string;
}

interface EloPoint {
  id: number;
  elo_before: number;
  elo_after: number;
  delta: number;
  ts: number;
}

type Scope = 'national' | 'local' | 'friends';

const CATEGORY_LABEL: Record<string, string> = {
  MS: '男单', WS: '女单', MD: '男双', WD: '女双', XD: '混双',
};
const PAGE_SIZE = 20;

export default function RankPage() {
  const [tab, setTab] = useState<'amateur' | 'pro'>('amateur');
  const [scope, setScope] = useState<Scope>('national');
  const [category, setCategory] = useState('MS');
  const [players, setPlayers] = useState<Player[]>([]);
  const [selected, setSelected] = useState<Player | null>(null);
  const [history, setHistory] = useState<EloPoint[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialId = useRef<number | null>(null);

  useLoad((params) => {
    initialId.current = params.id ? Number(params.id) : null;
  });

  useShareAppMessage(() => ({
    title: selected ? `${selected.name}｜羽球天梯战绩` : '羽球天梯榜｜看看你排第几',
    path: selected ? `/pages/rank/index?id=${selected.id}` : '/pages/rank/index',
  }));

  const openPlayer = async (player: Player) => {
    setSelected(player);
    setLoading(true);
    try {
      const response = await Network.request({ url: `/api/rank/player/${player.id}`, method: 'GET' });
      const data = (response as { data: { player: Player; eloHistory: EloPoint[] } }).data;
      setSelected(data.player ?? player);
      setHistory((data.eloHistory ?? []).reverse());
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const load = async (
    nextTab: 'amateur' | 'pro' = tab,
    nextScope: Scope = scope,
    nextCategory: string = category,
  ) => {
    setLoading(true);
    setError('');
    setVisibleCount(PAGE_SIZE);
    try {
      const response = await Network.request({
        url: '/api/rank/players',
        method: 'GET',
        data: {
          kind: nextTab,
          scope: nextTab === 'amateur' ? nextScope : undefined,
          category: nextTab === 'pro' ? nextCategory : undefined,
        },
      });
      const list = (response as { data: Player[] }).data ?? [];
      setPlayers(list);
      const target = list.find((player) => player.id === initialId.current);
      if (target) {
        initialId.current = null;
        void openPlayer(target);
      }
    } catch {
      setPlayers([]);
      setError('排名数据加载失败');
    } finally {
      setLoading(false);
    }
  };

  useDidShow(() => { void load(); });

  const changeTab = (next: 'amateur' | 'pro') => {
    setTab(next);
    setSelected(null);
    void load(next, scope, category);
  };

  const maxElo = Math.max(...history.map((point) => point.elo_after), selected?.elo ?? 1200, 1);
  const minElo = Math.min(...history.map((point) => point.elo_after), selected?.elo ?? 1200);
  const spread = Math.max(maxElo - minElo, 40);

  if (selected) {
    const winRate = selected.match_count ? Math.round(selected.win_count / selected.match_count * 100) : 0;
    return (
      <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
        <Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回排行榜</Text></Button>
        <Card className="mt-3">
          <CardHeader>
            <View className="flex items-start justify-between gap-3">
              <View>
                <CardTitle className="text-xl font-black">{selected.name}</CardTitle>
                <CardDescription className="mt-1">{selected.country || selected.play_style || '羽球选手'}</CardDescription>
              </View>
              <Badge variant="secondary">{selected.player_type === 'pro' ? CATEGORY_LABEL[selected.bwf_category ?? ''] || 'BWF' : '业余认证'}</Badge>
            </View>
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2">
            {selected.player_type === 'pro' ? (
              <>
                <View className="rounded-xl bg-muted p-3 text-center"><Text className="block text-xl font-black">#{selected.bwf_rank || '-'}</Text><Text className="text-xs text-muted-foreground">世界排名</Text></View>
                <View className="rounded-xl bg-muted p-3 text-center"><Text className="block text-xl font-black">{selected.bwf_points || '-'}</Text><Text className="text-xs text-muted-foreground">BWF 积分</Text></View>
                <View className="rounded-xl bg-muted p-3 text-center"><Text className="block text-xl font-black">{selected.country || '-'}</Text><Text className="text-xs text-muted-foreground">国家地区</Text></View>
              </>
            ) : (
              <>
                <View className="rounded-xl bg-muted p-3 text-center"><Text className="block text-xl font-black text-primary">{selected.elo}</Text><Text className="text-xs text-muted-foreground">Elo 积分</Text></View>
                <View className="rounded-xl bg-muted p-3 text-center"><Text className="block text-xl font-black">{selected.match_count}</Text><Text className="text-xs text-muted-foreground">比赛场次</Text></View>
                <View className="rounded-xl bg-muted p-3 text-center"><Text className="block text-xl font-black">{winRate}%</Text><Text className="text-xs text-muted-foreground">胜率</Text></View>
              </>
            )}
          </CardContent>
        </Card>

        {selected.player_type === 'amateur' ? (
          <Card className="mt-4">
            <CardHeader><CardTitle className="font-black">积分走势</CardTitle><CardDescription>由裁判计分台认证比赛自动更新</CardDescription></CardHeader>
            <CardContent className="flex h-44 items-end gap-2">
              {history.map((point) => {
                const height = 35 + ((point.elo_after - minElo) / spread) * 65;
                return (
                  <View key={point.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <Text className={`text-xs ${point.delta >= 0 ? 'text-primary' : 'text-destructive'}`}>{point.delta >= 0 ? '+' : ''}{point.delta}</Text>
                    <View className="w-full rounded-t bg-primary" style={{ height: `${height}%` }} />
                    <Text className="text-xs text-muted-foreground">{point.elo_after}</Text>
                  </View>
                );
              })}
              {!history.length && !loading ? <Text className="m-auto text-sm text-muted-foreground">完成认证比赛后会生成积分曲线</Text> : null}
            </CardContent>
          </Card>
        ) : null}

        <Button className="mt-4 w-full" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享我的战绩</Text></Button>
      </View>
    );
  }

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
      <View className="flex items-end justify-between">
        <View><Text className="block text-xl font-black">天梯榜</Text><Text className="mt-0.5 block text-xs text-muted-foreground">业余 Elo 与职业 BWF 双轨排名</Text></View>
        <Badge variant="secondary">数据榜</Badge>
      </View>
      <View className="mt-4 grid grid-cols-2 gap-2">
        <Button variant={tab === 'amateur' ? 'default' : 'secondary'} onClick={() => changeTab('amateur')}><Text>业余 Elo</Text></Button>
        <Button variant={tab === 'pro' ? 'default' : 'secondary'} onClick={() => changeTab('pro')}><Text>职业 BWF</Text></Button>
      </View>

      <ScrollView scrollX enhanced showScrollbar={false} className="mt-3 whitespace-nowrap">
        <View className="flex gap-2 pb-1">
          {tab === 'amateur' ? ([['national', '全国榜'], ['local', '同城榜'], ['friends', '好友榜']] as Array<[Scope, string]>).map(([key, label]) => (
            <Badge key={key} variant={scope === key ? 'default' : 'secondary'} onClick={() => { setScope(key); void load('amateur', key, category); }}>{label}</Badge>
          )) : Object.entries(CATEGORY_LABEL).map(([key, label]) => (
            <Badge key={key} variant={category === key ? 'default' : 'secondary'} onClick={() => { setCategory(key); void load('pro', scope, key); }}>{label}</Badge>
          ))}
        </View>
      </ScrollView>

      <View className="mt-4 flex flex-col gap-2">
        {players.slice(0, visibleCount).map((player, index) => (
          <Card key={player.id} size="sm" onClick={() => void openPlayer(player)} hoverClass="scale-[0.99] opacity-90">
            <CardHeader>
              <View className="flex items-center gap-3">
                <Text className={`w-8 text-center text-lg font-black ${index < 3 ? 'text-primary' : 'text-muted-foreground'}`}>#{index + 1}</Text>
                <View className="min-w-0 flex-1"><CardTitle className="font-bold">{player.name}</CardTitle><CardDescription className="mt-0.5 truncate text-xs">{player.country || player.play_style} · {player.match_count}场 {player.win_count}胜</CardDescription></View>
                <View className="items-end"><Text className="block text-lg font-black text-primary">{tab === 'pro' ? `#${player.bwf_rank || '-'}` : player.elo}</Text><Text className="block text-xs text-muted-foreground">{tab === 'pro' ? 'BWF' : 'Elo'}</Text></View>
              </View>
            </CardHeader>
          </Card>
        ))}
        {loading ? <><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></> : null}
        {!loading && error ? <Card><CardHeader><CardTitle>排行榜加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void load()}><Text>重新加载</Text></Button></CardHeader></Card> : null}
        {!loading && !error && !players.length ? <Card><CardHeader><CardTitle>暂无排名</CardTitle><CardDescription>该分类暂时没有可展示的数据。</CardDescription></CardHeader></Card> : null}
        {!loading && !error && players.length ? <View className="flex flex-col items-center gap-2 py-3"><Text className="text-xs text-muted-foreground">已显示 {Math.min(visibleCount, players.length)} / {players.length}</Text>{visibleCount < players.length ? <Button variant="outline" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}><Text>加载更多排名</Text></Button> : null}</View> : null}
      </View>
    </View>
  );
}
