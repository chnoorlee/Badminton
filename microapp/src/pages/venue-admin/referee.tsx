import { Text, View } from '@tarojs/components';
import Taro, { useDidShow, useShareAppMessage } from '@tarojs/taro';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

const CACHE_KEY = 'badminton-referee-active-match';
const REASONS = [
  { key: 'smash', label: '扣杀' }, { key: 'drop', label: '吊球' },
  { key: 'net', label: '网前' }, { key: 'clear', label: '高远球' },
  { key: 'error', label: '对方失误' }, { key: 'other', label: '其他' },
];
const FORMATS = [
  { points: 11, cap: 15, label: '11 分制' },
  { points: 15, cap: 21, label: '15 分制' },
  { points: 21, cap: 30, label: '21 分制' },
];

interface Player { id: number; name: string; elo: number; }
interface Match {
  id: number; side_a: string; side_b: string; score_a: number; score_b: number;
  games_a: number; games_b: number; current_game: number; target_points: number;
  cap_points: number; win_by: number; best_of: number; status: string; winner: string;
  player_a_id?: number; player_b_id?: number;
}

export default function RefereePage() {
  const [aName, setAName] = useState('选手 A');
  const [bName, setBName] = useState('选手 B');
  const [aPlayerId, setAPlayerId] = useState<number | undefined>();
  const [bPlayerId, setBPlayerId] = useState<number | undefined>();
  const [players, setPlayers] = useState<Player[]>([]);
  const [targetPoints, setTargetPoints] = useState(21);
  const [capPoints, setCapPoints] = useState(30);
  const [bestOf, setBestOf] = useState(3);
  const [reason, setReason] = useState('other');
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [error, setError] = useState('');

  const saveMatch = (match: Match | null) => {
    setActiveMatch(match);
    try {
      if (match && match.status === '进行中') Taro.setStorageSync(CACHE_KEY, match.id);
      else Taro.removeStorageSync(CACHE_KEY);
    } catch { /* storage is best effort */ }
  };

  const restore = async () => {
    setLoading(true);
    setError('');
    try {
      const playerRes = await Network.request({ url: '/api/rank/players', method: 'GET', data: { kind: 'amateur', scope: 'local' } });
      setPlayers(((playerRes as { data: Player[] }).data ?? []).slice(0, 12));
      let cachedId = 0;
      try { cachedId = Number(Taro.getStorageSync(CACHE_KEY) || 0); } catch { /* no cache */ }
      if (cachedId) {
        const matchRes = await Network.request({ url: `/api/venue/matches/${cachedId}`, method: 'GET' });
        const cached = (matchRes as { data: Match | null }).data;
        if (cached?.status === '进行中') saveMatch(cached);
        else saveMatch(null);
      }
    } catch {
      setError('裁判台数据加载失败');
    } finally {
      setLoading(false);
    }
  };

  useDidShow(() => { void restore(); });
  useShareAppMessage(() => ({
    title: activeMatch
      ? `${activeMatch.side_a} ${activeMatch.games_a}:${activeMatch.games_b} ${activeMatch.side_b}｜实时比分`
      : '羽球裁判计分台',
    path: '/pages/venue-admin/referee',
  }));

  const showError = async (fallback: string) => {
    await Taro.showToast({ title: fallback, icon: 'none' });
  };

  const createMatch = async () => {
    if (!aName.trim() || !bName.trim() || aName.trim() === bName.trim()) {
      await showError('请填写两位不同的选手');
      return;
    }
    setBusy(true);
    try {
      const response = await Network.request({
        url: '/api/venue/matches', method: 'POST',
        data: {
          side_a: aName.trim(), side_b: bName.trim(), target_points: targetPoints,
          win_by: 2, cap_points: capPoints, best_of: bestOf, referee: '现场裁判',
          player_a_id: aPlayerId, player_b_id: bPlayerId,
        },
      });
      saveMatch((response as { data: Match }).data);
      await Taro.showToast({ title: '对局已创建', icon: 'success' });
    } catch {
      await showError('创建对局失败');
    } finally {
      setBusy(false);
    }
  };

  const addPoint = async (side: 'a' | 'b') => {
    if (!activeMatch || activeMatch.status !== '进行中' || busy) return;
    setBusy(true);
    try {
      const response = await Network.request({
        url: `/api/venue/matches/${activeMatch.id}/score`, method: 'POST', data: { side, reason },
      });
      const match = (response as { data: Match }).data;
      saveMatch(match);
      if (match.status === '结束') await Taro.showToast({ title: `胜者：${match.winner}`, icon: 'success', duration: 2500 });
    } catch {
      await showError('计分同步失败，请重试');
    } finally {
      setBusy(false);
    }
  };

  const undo = async () => {
    if (!activeMatch || busy) return;
    setBusy(true);
    try {
      const response = await Network.request({ url: `/api/venue/matches/${activeMatch.id}/undo`, method: 'POST' });
      saveMatch((response as { data: Match }).data);
      await Taro.showToast({ title: '已撤销上一分', icon: 'none' });
    } catch {
      await showError('当前不可撤销');
    } finally {
      setBusy(false);
    }
  };

  const finish = () => {
    if (!activeMatch || busy) return;
    void Taro.showModal({
      title: '提前结束对局',
      content: '系统将按当前局分与比分判定胜者，结果不可撤销。',
      success: async ({ confirm }) => {
        if (!confirm) return;
        setBusy(true);
        try {
          const response = await Network.request({ url: `/api/venue/matches/${activeMatch.id}/finish`, method: 'POST' });
          saveMatch((response as { data: Match }).data);
        } catch {
          await showError('当前平局，请继续计分');
        } finally {
          setBusy(false);
        }
      },
    });
  };

  const selectPlayer = (side: 'a' | 'b', player: Player) => {
    if (side === 'a') { setAName(player.name); setAPlayerId(player.id); }
    else { setBName(player.name); setBPlayerId(player.id); }
  };

  if (loading) return <View className="dark sport-page min-h-screen bg-background p-4"><Skeleton className="h-14 w-full" /><Skeleton className="mt-4 h-72 w-full" /></View>;

  if (!activeMatch) {
    return (
      <View className="dark sport-page min-h-screen bg-background px-4 pb-8 pt-4 text-foreground">
        <View className="mb-4 flex items-start justify-between"><View><Text className="block text-xl font-black">裁判计分台</Text><Text className="mt-1 block text-xs text-muted-foreground">创建认证对局，完赛后自动更新 Elo</Text></View><Badge variant="secondary">实时同步</Badge></View>
        {error ? <Card className="mb-3"><CardContent className="py-4 text-sm text-destructive">{error}</CardContent></Card> : null}
        <Card>
          <CardHeader><CardTitle>选手与赛制</CardTitle><CardDescription>关联本地天梯选手可自动计算积分</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <View><Text className="mb-2 block text-xs font-bold text-muted-foreground">A 方</Text><Input value={aName} onInput={(event) => { setAName(event.detail.value); setAPlayerId(undefined); }} placeholder="选手 A" /></View>
            <View className="flex flex-wrap gap-1.5">{players.slice(0, 6).map((player) => <Button key={`a-${player.id}`} size="sm" variant={aPlayerId === player.id ? 'default' : 'outline'} disabled={bPlayerId === player.id} onClick={() => selectPlayer('a', player)}>{player.name} · {player.elo}</Button>)}</View>
            <View><Text className="mb-2 block text-xs font-bold text-muted-foreground">B 方</Text><Input value={bName} onInput={(event) => { setBName(event.detail.value); setBPlayerId(undefined); }} placeholder="选手 B" /></View>
            <View className="flex flex-wrap gap-1.5">{players.slice(0, 6).map((player) => <Button key={`b-${player.id}`} size="sm" variant={bPlayerId === player.id ? 'default' : 'outline'} disabled={aPlayerId === player.id} onClick={() => selectPlayer('b', player)}>{player.name} · {player.elo}</Button>)}</View>
            <View><Text className="mb-2 block text-xs font-bold text-muted-foreground">每局分制</Text><View className="grid grid-cols-3 gap-2">{FORMATS.map((format) => <Button key={format.points} variant={targetPoints === format.points ? 'default' : 'outline'} onClick={() => { setTargetPoints(format.points); setCapPoints(format.cap); }}>{format.label}</Button>)}</View></View>
            <View><Text className="mb-2 block text-xs font-bold text-muted-foreground">比赛局数</Text><View className="grid grid-cols-3 gap-2">{[1, 3, 5].map((count) => <Button key={count} variant={bestOf === count ? 'default' : 'outline'} onClick={() => setBestOf(count)}>{count === 1 ? '一局定胜负' : `${count} 局 ${Math.floor(count / 2) + 1} 胜`}</Button>)}</View></View>
            <Button className="h-12 w-full text-base font-black" disabled={busy} onClick={() => void createMatch()}>开始对局</Button>
          </CardContent>
        </Card>
      </View>
    );
  }

  const totalPoints = activeMatch.score_a + activeMatch.score_b;
  const server = totalPoints % 2 === 0 ? 'a' : 'b';
  const needGames = Math.floor(activeMatch.best_of / 2) + 1;
  const pointHint = activeMatch.status === '结束'
    ? `胜者：${activeMatch.winner}`
    : activeMatch.games_a === needGames - 1 || activeMatch.games_b === needGames - 1
      ? '赛点局' : `第 ${activeMatch.current_game} 局`;

  return (
    <View className={`dark sport-page bg-background p-4 text-foreground ${fullScreen ? 'fixed inset-0 z-50 min-h-screen overflow-y-auto' : 'min-h-screen'}`}>
      <View className="mb-3 flex items-center justify-between">
        <View><Text className="block text-lg font-black">裁判计分台</Text><Text className="text-xs text-muted-foreground">{activeMatch.target_points} 分制 · {activeMatch.best_of} 局制 · {pointHint}</Text></View>
        <Button size="sm" variant="outline" onClick={() => setFullScreen((value) => !value)}>{fullScreen ? '退出全屏' : '全屏看板'}</Button>
      </View>

      <View className="mb-3 grid grid-cols-2 gap-3">
        {(['a', 'b'] as const).map((side) => {
          const isA = side === 'a';
          const name = isA ? activeMatch.side_a : activeMatch.side_b;
          const score = isA ? activeMatch.score_a : activeMatch.score_b;
          const games = isA ? activeMatch.games_a : activeMatch.games_b;
          const serving = server === side && activeMatch.status === '进行中';
          return <Card key={side} className={isA ? 'ring-red-400/40' : 'ring-sky-400/40'}>
            <CardContent className="flex flex-col items-center px-2 py-5">
              <View className="flex items-center gap-1"><Text className="font-black">{name}</Text>{serving ? <Badge variant="secondary">发球</Badge> : null}</View>
              <Text className={`my-2 text-7xl font-black ${isA ? 'text-red-400' : 'text-sky-400'}`}>{score}</Text>
              <Text className="text-sm text-muted-foreground">局分 {games}</Text>
              <Button className={`mt-4 h-20 w-full text-2xl font-black ${isA ? 'bg-red-500 text-white' : 'bg-sky-500 text-white'}`} disabled={busy || activeMatch.status !== '进行中'} onClick={() => void addPoint(side)}>+1</Button>
            </CardContent>
          </Card>;
        })}
      </View>

      <Card className="mb-3" size="sm"><CardContent><Text className="mb-2 block text-xs font-bold text-muted-foreground">本分归因</Text><View className="grid grid-cols-3 gap-2">{REASONS.map((item) => <Button key={item.key} size="sm" variant={reason === item.key ? 'default' : 'outline'} onClick={() => setReason(item.key)}>{item.label}</Button>)}</View></CardContent></Card>

      {activeMatch.status === '结束' ? (
        <Card><CardHeader><CardTitle className="text-center">🏆 {activeMatch.winner} 获胜</CardTitle><CardDescription className="text-center">结果已同步至天梯系统</CardDescription></CardHeader><CardContent><Button className="w-full" onClick={() => { saveMatch(null); setFullScreen(false); }}>创建新对局</Button></CardContent></Card>
      ) : (
        <View className="grid grid-cols-2 gap-3"><Button variant="outline" disabled={busy || totalPoints === 0} onClick={() => void undo()}>撤销上一分</Button><Button variant="destructive" disabled={busy} onClick={finish}>提前结束</Button></View>
      )}
    </View>
  );
}
