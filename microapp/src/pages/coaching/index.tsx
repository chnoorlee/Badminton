import { ScrollView, Text, Video as TaroVideo, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

interface Taxonomy { categories: string[]; levels: string[]; counts: Record<string, number> }
interface Video { id: number; title: string; category: string; level: string; coach: string; duration_s: number; tags: string; video_url?: string; source?: string }
interface PlanStep { key: string; day: number; title: string; minutes: number; focus: string; completed: boolean }

export default function CoachingPage() {
  const [tab, setTab] = useState<'lessons' | 'plan'>('lessons');
  const [taxonomy, setTaxonomy] = useState<Taxonomy | null>(null);
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [videos, setVideos] = useState<Video[]>([]);
  const [selected, setSelected] = useState<Video | null>(null);
  const [plan, setPlan] = useState<PlanStep[]>([]);
  const [planLevel, setPlanLevel] = useState('初级');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initialId = useRef<number | null>(null);

  useLoad((params) => { initialId.current = params.id ? Number(params.id) : null; });

  useShareAppMessage(() => ({
    title: selected ? `${selected.title}｜羽球技术教学` : '羽球门户｜跟练羽球技术',
    path: selected ? `/pages/coaching/index?id=${selected.id}` : '/pages/coaching/index',
  }));

  const loadVideos = async (nextCategory = category, nextLevel = level) => {
    setLoading(true);
    setError('');
    try {
      const response = await Network.request({
        url: '/api/coaching/videos',
        method: 'GET',
        data: { category: nextCategory || undefined, level: nextLevel || undefined },
      });
      const list = (response as { data: Video[] }).data ?? [];
      setVideos(list);
      const target = list.find((video) => video.id === initialId.current);
      if (target) {
        initialId.current = null;
        setSelected(target);
      }
    } catch {
      setVideos([]);
      setError('教学内容加载失败');
    } finally {
      setLoading(false);
    }
  };

  const loadPlan = async (nextLevel = planLevel) => {
    setLoading(true);
    try {
      const response = await Network.request({
        url: '/api/coaching/plan',
        method: 'GET',
        data: { level: nextLevel, user_id: 'local-user' },
      });
      setPlan((response as { data: PlanStep[] }).data ?? []);
    } catch {
      setPlan([]);
    } finally {
      setLoading(false);
    }
  };

  useDidShow(() => {
    Network.request({ url: '/api/coaching/taxonomy', method: 'GET' })
      .then((response) => setTaxonomy((response as { data: Taxonomy }).data))
      .catch(() => setTaxonomy(null));
    void loadVideos();
    void loadPlan();
  });

  const openVideo = async (video: Video) => {
    setLoading(true);
    try {
      const response = await Network.request({ url: `/api/coaching/videos/${video.id}`, method: 'GET' });
      setSelected((response as { data: Video }).data ?? video);
    } catch {
      setSelected(video);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = async (step: PlanStep) => {
    try {
      const response = await Network.request({
        url: `/api/coaching/plan/${encodeURIComponent(step.key)}/toggle`,
        method: 'POST',
        data: { user_id: 'local-user' },
      });
      const state = (response as { data: { completed: boolean } }).data;
      setPlan((current) => current.map((item) => item.key === step.key ? { ...item, completed: state.completed } : item));
    } catch {
      void Taro.showToast({ title: '训练进度保存失败', icon: 'none' });
    }
  };

  if (selected) {
    const points = (selected.tags || selected.category).split(/[,，]/).filter(Boolean);
    return (
      <View className="dark min-h-screen bg-background pb-6 text-foreground">
        <View className="px-4 pt-4"><Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回教学列表</Text></Button></View>
        {selected.video_url ? <TaroVideo src={selected.video_url} controls objectFit="contain" className="mt-3 h-64 w-full bg-black" /> : <View className="mx-4 mt-3 flex h-48 items-center justify-center rounded-xl bg-muted"><Text className="text-6xl">🎓</Text></View>}
        <View className="flex flex-col gap-4 px-4 pt-4">
          <Card><CardHeader><View className="flex items-start justify-between gap-3"><View className="flex-1"><Badge variant="secondary">{selected.category} · {selected.level}</Badge><CardTitle className="mt-2 text-xl font-black">{selected.title}</CardTitle><CardDescription className="mt-1">{selected.coach} · {Math.max(1, Math.ceil(selected.duration_s / 60))} 分钟</CardDescription></View></View></CardHeader></Card>
          <Card><CardHeader><CardTitle className="font-black">动作分解</CardTitle><CardDescription>先慢速建立正确动作，再逐步提高节奏。</CardDescription></CardHeader><CardContent className="flex flex-col gap-3">{points.map((point, index) => <View key={point} className="flex gap-3"><View className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground"><Text>{index + 1}</Text></View><View><Text className="block text-sm font-bold">{point}</Text><Text className="mt-0.5 block text-xs text-muted-foreground">保持身体放松，完成动作后及时回中。</Text></View></View>)}</CardContent></Card>
          <Card><CardHeader><CardTitle className="font-black">本次训练</CardTitle><CardDescription>3 组 × 10 次，组间休息 45 秒；出现疼痛时立即停止。</CardDescription></CardHeader></Card>
          <Button onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享给球友</Text></Button>
        </View>
      </View>
    );
  }

  return (
    <View className="dark min-h-screen bg-background px-4 py-4 text-foreground">
      <View><Text className="block text-xl font-black">技术教学</Text><Text className="mt-0.5 block text-xs text-muted-foreground">视频拆解、动作要点与阶段训练计划</Text></View>
      <View className="mt-4 grid grid-cols-2 gap-2"><Button variant={tab === 'lessons' ? 'default' : 'secondary'} onClick={() => setTab('lessons')}><Text>分类教学</Text></Button><Button variant={tab === 'plan' ? 'default' : 'secondary'} onClick={() => setTab('plan')}><Text>训练计划</Text></Button></View>

      {tab === 'lessons' ? (
        <View>
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!category ? 'default' : 'secondary'} onClick={() => { setCategory(''); void loadVideos('', level); }}>全部技术</Badge>{(taxonomy?.categories ?? []).map((item) => <Badge key={item} variant={category === item ? 'default' : 'secondary'} onClick={() => { setCategory(item); void loadVideos(item, level); }}>{item} {taxonomy?.counts[item] || ''}</Badge>)}</View></ScrollView>
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-2 whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!level ? 'default' : 'secondary'} onClick={() => { setLevel(''); void loadVideos(category, ''); }}>全部难度</Badge>{(taxonomy?.levels ?? []).map((item) => <Badge key={item} variant={level === item ? 'default' : 'secondary'} onClick={() => { setLevel(item); void loadVideos(category, item); }}>{item}</Badge>)}</View></ScrollView>
          <View className="mt-4 flex flex-col gap-3">
            {videos.map((video) => <Card key={video.id} onClick={() => void openVideo(video)} hoverClass="scale-[0.99] opacity-90"><CardHeader><View className="flex items-center gap-3"><View className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-muted"><Text className="text-2xl">▶️</Text></View><View className="min-w-0 flex-1"><View className="flex gap-2"><Badge variant="secondary">{video.category}</Badge><Badge variant="outline">{video.level}</Badge></View><CardTitle className="mt-2 font-black">{video.title}</CardTitle><CardDescription className="mt-1">{video.coach} · {Math.max(1, Math.ceil(video.duration_s / 60))} 分钟</CardDescription></View><Text className="text-muted-foreground">→</Text></View></CardHeader></Card>)}
            {loading ? <><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></> : null}
            {!loading && error ? <Card><CardHeader><CardTitle>教学加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void loadVideos()}><Text>重新加载</Text></Button></CardHeader></Card> : null}
            {!loading && !error && !videos.length ? <Card><CardHeader><CardTitle>暂无匹配课程</CardTitle><CardDescription>调整技术分类或难度后再试。</CardDescription></CardHeader></Card> : null}
          </View>
        </View>
      ) : (
        <View>
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1">{['初级', '中级', '高级'].map((item) => <Badge key={item} variant={planLevel === item ? 'default' : 'secondary'} onClick={() => { setPlanLevel(item); void loadPlan(item); }}>{item}计划</Badge>)}</View></ScrollView>
          <Card className="mt-4"><CardHeader><CardTitle className="font-black">5 天阶段训练</CardTitle><CardDescription>每天 15–30 分钟，完成后勾选记录进度。</CardDescription></CardHeader><CardContent className="flex flex-col gap-3">{plan.map((step) => <View key={step.key} className="flex items-center gap-3"><Button size="icon-sm" variant={step.completed ? 'default' : 'outline'} onClick={() => void toggleStep(step)}><Text>{step.completed ? '✓' : step.day}</Text></Button><View className="min-w-0 flex-1"><Text className={`block text-sm font-bold ${step.completed ? 'line-through text-muted-foreground' : ''}`}>{step.title}</Text><Text className="mt-0.5 block text-xs text-muted-foreground">{step.minutes} 分钟 · {step.focus}</Text></View></View>)}</CardContent><CardFooter><Text className="text-xs text-muted-foreground">已完成 {plan.filter((step) => step.completed).length}/{plan.length} 天</Text></CardFooter></Card>
        </View>
      )}
    </View>
  );
}
