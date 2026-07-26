import { ScrollView, Text, Video as TaroVideo, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { Network } from '@/network';

interface Taxonomy { categories: string[]; levels: string[]; counts: Record<string, number> }
interface Video { id: number; title: string; category: string; level: string; coach: string; duration_s: number; tags: string; video_url?: string; source?: string }
interface PlanStep { key: string; day: number; title: string; minutes: number; focus: string; completed: boolean }
interface TechniquePost { id: number; author_name: string; section: string; content_type: 'note' | 'article' | 'video'; title: string; body: string; level: string; tags: string; like_count: number; comment_count: number }
interface ExploreItem { key: string; kind: 'video' | 'post'; title: string; summary: string; category: string; level: string; author: string; tags: string; video?: Video; post?: TechniquePost }

type Tab = 'discover' | 'video' | 'post' | 'plan';

export default function CoachingPage() {
  const [tab, setTab] = useState<Tab>('discover');
  const [taxonomy, setTaxonomy] = useState<Taxonomy | null>(null);
  const [keyword, setKeyword] = useState('');
  const [level, setLevel] = useState('');
  const [query, setQuery] = useState('');
  const [videos, setVideos] = useState<Video[]>([]);
  const [posts, setPosts] = useState<TechniquePost[]>([]);
  const [selected, setSelected] = useState<Video | null>(null);
  const [plan, setPlan] = useState<PlanStep[]>([]);
  const [planLevel, setPlanLevel] = useState('初级');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftType, setDraftType] = useState<'note' | 'video'>('note');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftMedia, setDraftMedia] = useState('');
  const [updatingStep, setUpdatingStep] = useState('');
  const [publishing, setPublishing] = useState(false);
  const initialId = useRef<number | null>(null);

  useLoad((params) => { initialId.current = params.id ? Number(params.id) : null; });

  useShareAppMessage(() => ({
    title: selected ? `${selected.title}｜羽球技术教学` : '羽球技术｜教学、短视频与训练社区',
    path: selected ? `/pages/coaching/index?id=${selected.id}` : '/pages/coaching/index',
  }));

  const loadVideos = async () => {
    try {
      const response = await Network.request({ url: '/api/coaching/videos', method: 'GET' });
      const list = (response as { data: Video[] }).data ?? [];
      setVideos(list);
      const target = list.find((video) => video.id === initialId.current);
      if (target) { initialId.current = null; setSelected(target); }
    } catch {
      setVideos([]);
      setError('教学视频加载失败');
    }
  };

  const loadPosts = async () => {
    try {
      const response = await Network.request({ url: '/api/community/posts', method: 'GET', data: { scope: 'technique', limit: 60 } });
      setPosts((response as { data: TechniquePost[] }).data ?? []);
    } catch {
      setPosts([]);
    }
  };

  const loadPlan = async (nextLevel = planLevel) => {
    try {
      const response = await Network.request({ url: '/api/coaching/plan', method: 'GET', data: { level: nextLevel } });
      setPlan((response as { data: PlanStep[] }).data ?? []);
    } catch {
      setPlan([]);
    }
  };

  const bootstrap = async () => {
    setLoading(true);
    setError('');
    await Promise.all([
      Network.request({ url: '/api/coaching/taxonomy', method: 'GET' })
        .then((response) => setTaxonomy((response as { data: Taxonomy }).data))
        .catch(() => setTaxonomy(null)),
      loadVideos(),
      loadPosts(),
      loadPlan(),
    ]);
    setLoading(false);
  };

  useDidShow(() => { void bootstrap(); });

  const items = useMemo(() => {
    const videoItems: ExploreItem[] = videos.map((video) => ({
      key: `video-${video.id}`, kind: 'video', title: video.title,
      summary: `${video.tags || video.category} · ${Math.max(1, Math.ceil(video.duration_s / 60))} 分钟跟练`,
      category: video.category, level: video.level, author: video.coach, tags: video.tags, video,
    }));
    const postItems: ExploreItem[] = posts.map((post) => ({
      key: `post-${post.id}`, kind: 'post', title: post.title, summary: post.body,
      category: post.section, level: post.level, author: post.author_name, tags: post.tags, post,
    }));
    const mixed: ExploreItem[] = [];
    const longest = Math.max(videoItems.length, postItems.length);
    for (let index = 0; index < longest; index += 1) {
      if (postItems[index]) mixed.push(postItems[index]);
      if (videoItems[index]) mixed.push(videoItems[index]);
    }
    const normalizedQuery = query.trim().toLowerCase();
    return mixed.filter((item) => {
      if (tab === 'video' && item.kind !== 'video') return false;
      if (tab === 'post' && item.kind !== 'post') return false;
      if (level && item.level !== level && item.level !== '全部水平') return false;
      if (keyword && !`${item.category},${item.tags}`.includes(keyword)) return false;
      if (normalizedQuery && !`${item.title}${item.summary}${item.tags}`.toLowerCase().includes(normalizedQuery)) return false;
      return true;
    });
  }, [videos, posts, query, tab, level, keyword]);

  const columns = useMemo(() => items.reduce<[ExploreItem[], ExploreItem[]]>((result, item, index) => {
    result[index % 2].push(item);
    return result;
  }, [[], []]), [items]);

  const openItem = async (item: ExploreItem) => {
    if (item.post) {
      void Taro.navigateTo({ url: `/pages/community/index?id=${item.post.id}` });
      return;
    }
    if (!item.video) return;
    setLoading(true);
    try {
      const response = await Network.request({ url: `/api/coaching/videos/${item.video.id}`, method: 'GET' });
      setSelected((response as { data: Video }).data ?? item.video);
    } catch {
      setSelected(item.video);
    } finally {
      setLoading(false);
    }
  };

  const toggleStep = async (step: PlanStep) => {
    if (updatingStep) return;
    setUpdatingStep(step.key);
    try {
      const response = await Network.request({ url: `/api/coaching/plan/${encodeURIComponent(step.key)}/toggle`, method: 'POST' });
      const state = (response as { data: { completed: boolean } }).data;
      setPlan((current) => current.map((item) => item.key === step.key ? { ...item, completed: state.completed } : item));
    } catch {
      void Taro.showToast({ title: '训练进度保存失败', icon: 'none' });
    } finally {
      setUpdatingStep('');
    }
  };

  const publish = async () => {
    if (!draftTitle.trim() || !draftBody.trim() || publishing) {
      void Taro.showToast({ title: '请填写标题和内容', icon: 'none' });
      return;
    }
    setPublishing(true);
    try {
      await Network.request({
        url: '/api/community/posts', method: 'POST',
        data: {
          author_name: '羽球用户', section: draftType === 'video' ? '技术教学' : '训练笔记',
          content_type: draftType, title: draftTitle.trim(), body: draftBody.trim(),
          media_url: draftType === 'video' ? draftMedia.trim() : '', level: level || '全部水平',
          tags: keyword || '训练分享', source_route: '/pages/coaching/index',
        },
      });
      setComposeOpen(false); setDraftTitle(''); setDraftBody(''); setDraftMedia('');
      await loadPosts();
      void Taro.showToast({ title: '已发布并同步到论坛', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '发布失败', icon: 'none' });
    } finally {
      setPublishing(false);
    }
  };

  if (selected) {
    const points = (selected.tags || selected.category).split(/[,，]/).filter(Boolean);
    return (
      <View className="dark sport-page min-h-screen bg-background pb-6 text-foreground">
        <View className="px-4 pt-4"><Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回技术发现</Text></Button></View>
        {selected.video_url ? <TaroVideo src={selected.video_url} controls objectFit="contain" className="mt-3 h-64 w-full bg-black" /> : <View className="mx-4 mt-3 flex h-48 items-center justify-center rounded-xl bg-muted"><Text className="text-6xl">🎓</Text></View>}
        <View className="flex flex-col gap-4 px-4 pt-4">
          <Card><CardHeader><Badge variant="secondary">{selected.category} · {selected.level}</Badge><CardTitle className="mt-2 text-xl font-black">{selected.title}</CardTitle><CardDescription>{selected.coach} · {Math.max(1, Math.ceil(selected.duration_s / 60))} 分钟</CardDescription></CardHeader></Card>
          <Card><CardHeader><CardTitle className="font-black">逐步动作拆解</CardTitle><CardDescription>先慢速建立正确动作，再逐步提高节奏。</CardDescription></CardHeader><CardContent className="flex flex-col gap-3">{points.map((point, index) => <View key={point} className="flex gap-3"><View className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-black text-primary-foreground"><Text>{index + 1}</Text></View><View><Text className="block text-sm font-bold">{point}</Text><Text className="mt-0.5 block text-xs text-muted-foreground">保持放松，完成动作后及时回中。</Text></View></View>)}</CardContent></Card>
          <Card><CardHeader><CardTitle className="font-black">本次训练与反馈</CardTitle><CardDescription>3 组 × 10 次，组间休息 45 秒；可到论坛发布练习视频，请球友评价。</CardDescription></CardHeader><CardFooter className="justify-end"><Button size="sm" onClick={() => { setSelected(null); setComposeOpen(true); setDraftType('video'); }}><Text>发布练习视频</Text></Button></CardFooter></Card>
          <Button variant="outline" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享给球友</Text></Button>
        </View>
      </View>
    );
  }

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
      <View className="flex items-end justify-between"><View><Text className="block text-xl font-black">技术发现</Text><Text className="mt-0.5 block text-xs text-muted-foreground">教学、短视频与社区笔记混合推荐</Text></View><Button size="sm" onClick={() => setComposeOpen(true)}><Text>＋ 发布</Text></Button></View>

      <ToggleGroup value={tab} onValueChange={(value) => value && setTab(value as Tab)} variant="outline" spacing={1} className="mt-4 grid w-full grid-cols-4">
        <ToggleGroupItem value="discover" size="sm"><Text>推荐</Text></ToggleGroupItem>
        <ToggleGroupItem value="video" size="sm"><Text>视频</Text></ToggleGroupItem>
        <ToggleGroupItem value="post" size="sm"><Text>帖子</Text></ToggleGroupItem>
        <ToggleGroupItem value="plan" size="sm"><Text>训练</Text></ToggleGroupItem>
      </ToggleGroup>

      {tab !== 'plan' ? (
        <View>
          <View className="mt-4 flex items-center gap-2"><Input value={query} onInput={(event) => setQuery(event.detail.value)} confirmType="search" placeholder="搜技术关键词、动作或战术" className="flex-1" /><Badge variant="secondary">实时筛选</Badge></View>
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-3 whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!level ? 'default' : 'secondary'} onClick={() => setLevel('')}>全部水平</Badge>{['入门', ...(taxonomy?.levels ?? []), '专业'].filter((item, index, all) => all.indexOf(item) === index).map((item) => <Badge key={item} variant={level === item ? 'default' : 'secondary'} onClick={() => setLevel(item)}>{item}</Badge>)}</View></ScrollView>
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-2 whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!keyword ? 'default' : 'secondary'} onClick={() => setKeyword('')}>猜你喜欢</Badge>{(taxonomy?.categories ?? []).map((item) => <Badge key={item} variant={keyword === item ? 'default' : 'secondary'} onClick={() => setKeyword(item)}>{item}</Badge>)}</View></ScrollView>
          <View className="mt-4 grid grid-cols-2 items-start gap-3">
            {columns.map((column, columnIndex) => <View key={columnIndex} className="flex flex-col gap-3">{column.map((item) => (
              <Card key={item.key} size="sm" onClick={() => void openItem(item)} hoverClass="scale-[0.98] opacity-90">
                <CardHeader><View className={cn('flex items-center justify-center rounded-xl bg-muted', item.kind === 'video' ? 'h-32' : 'h-20')}><Text className={item.kind === 'video' ? 'text-4xl' : 'text-3xl'}>{item.kind === 'video' ? '▶️' : '📝'}</Text></View><View className="mt-2 flex flex-wrap gap-1"><Badge variant="secondary">{item.category}</Badge><Badge variant="outline">{item.level}</Badge></View><CardTitle className="mt-1 text-sm font-black leading-5">{item.title}</CardTitle><CardDescription className={cn('text-xs leading-5', item.kind === 'post' ? 'line-clamp-4' : 'line-clamp-2')}>{item.summary}</CardDescription></CardHeader>
                <CardFooter className="justify-between"><Text className="truncate text-xs text-muted-foreground">{item.author}</Text><Text className="text-xs font-bold text-primary">{item.kind === 'video' ? '跟练' : '讨论'} →</Text></CardFooter>
              </Card>
            ))}</View>)}
          </View>
          {loading ? <View className="mt-3 grid grid-cols-2 gap-3"><Skeleton className="h-52 w-full" /><Skeleton className="h-64 w-full" /></View> : null}
          {!loading && error ? <Card className="mt-4"><CardHeader><CardTitle>部分内容加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void bootstrap()}><Text>重新加载</Text></Button></CardHeader></Card> : null}
          {!loading && !items.length ? <Empty className="mt-4"><EmptyHeader><EmptyMedia variant="icon"><Text>🎓</Text></EmptyMedia><EmptyTitle><Text>没有匹配内容</Text></EmptyTitle><EmptyDescription><Text>调整水平、关键词或内容类型后再试。</Text></EmptyDescription></EmptyHeader></Empty> : null}
          <Button className="mt-4 w-full" variant="outline" onClick={() => void Taro.navigateTo({ url: '/pages/community/index?section=%E6%8A%80%E6%9C%AF%E6%95%99%E5%AD%A6' })}><Text>进入论坛技术板块</Text></Button>
        </View>
      ) : (
        <View>
          <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1">{['初级', '中级', '高级'].map((item) => <Badge key={item} variant={planLevel === item ? 'default' : 'secondary'} onClick={() => { setPlanLevel(item); void loadPlan(item); }}>{item}计划</Badge>)}</View></ScrollView>
          <Card className="mt-4"><CardHeader><CardTitle className="font-black">5 天阶段训练</CardTitle><CardDescription>每天 15–30 分钟；完成一项后点击右侧按钮记录进度。</CardDescription></CardHeader><CardContent className="flex flex-col gap-3">{plan.map((step) => <View key={step.key} className="flex items-center gap-3"><Badge variant="outline">第 {step.day} 天</Badge><View className="min-w-0 flex-1"><Text className={cn('block text-sm font-bold', step.completed && 'line-through text-muted-foreground')}>{step.title}</Text><Text className="mt-0.5 block text-xs text-muted-foreground">{step.minutes} 分钟 · {step.focus}</Text></View><Button size="sm" variant={step.completed ? 'secondary' : 'outline'} disabled={Boolean(updatingStep)} onClick={() => void toggleStep(step)}><Text>{updatingStep === step.key ? '保存中…' : step.completed ? '撤销完成' : '标记完成'}</Text></Button></View>)}</CardContent><CardFooter><Text className="text-xs text-muted-foreground">已完成 {plan.filter((step) => step.completed).length}/{plan.length} 天</Text></CardFooter></Card>
        </View>
      )}

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="mx-4 max-h-[88vh] overflow-y-auto">
          <DialogHeader><DialogTitle><Text>发布我的技术内容</Text></DialogTitle><DialogDescription><Text>内容会同时进入技术发现和论坛。</Text></DialogDescription></DialogHeader>
          <FieldGroup className="gap-3">
            <Field><FieldLabel><Text>形式</Text></FieldLabel><ToggleGroup value={draftType} onValueChange={(value) => value && setDraftType(value as typeof draftType)} variant="outline" spacing={2}><ToggleGroupItem value="note"><Text>笔记 / 帖子</Text></ToggleGroupItem><ToggleGroupItem value="video"><Text>短视频</Text></ToggleGroupItem></ToggleGroup></Field>
            <Field><FieldLabel><Text>标题</Text></FieldLabel><Input value={draftTitle} onInput={(event) => setDraftTitle(event.detail.value)} placeholder="例如：反手过渡球四步练习" /></Field>
            <Field><FieldLabel><Text>内容</Text></FieldLabel><Textarea value={draftBody} onInput={(event) => setDraftBody(event.detail.value)} placeholder="写清动作、问题与练习反馈" /><FieldDescription><Text>关键词和水平筛选会帮助内容被合适的人发现。</Text></FieldDescription></Field>
            {draftType === 'video' ? <Field><FieldLabel><Text>视频地址</Text></FieldLabel><Input value={draftMedia} onInput={(event) => setDraftMedia(event.detail.value)} placeholder="抖音开放 API 返回地址（可稍后补）" /></Field> : null}
          </FieldGroup>
          <DialogFooter><Button variant="outline" disabled={publishing} onClick={() => setComposeOpen(false)}><Text>取消</Text></Button><Button disabled={!draftTitle.trim() || !draftBody.trim() || publishing} onClick={() => void publish()}><Text>{publishing ? '发布中…' : '发布并同步'}</Text></Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </View>
  );
}
