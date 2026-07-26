import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useRef, useState } from 'react';
import { SportBottomNav } from '@/components/app/sport-navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { Network } from '@/network';

interface CommunityPost {
  id: number;
  author_id: string;
  author_name: string;
  douyin_id: string;
  section: string;
  content_type: 'note' | 'article' | 'video';
  title: string;
  body: string;
  media_url?: string;
  level: string;
  tags: string;
  source_route: string;
  reward_points: number;
  like_count: number;
  comment_count: number;
  created_ts: number;
}

interface CommunityComment {
  id: number;
  author_name: string;
  body: string;
  created_ts: number;
}

interface CursorPage<T> { items: T[]; nextCursor: number | null }
const uniqueById = <T extends { id: number }>(items: T[]) => [...new Map(items.map((item) => [item.id, item])).values()];

interface RewardState {
  points: number;
  postCount: number;
  commentCount: number;
  nextLevelAt: number;
  rules: Array<{ action: string; points: number }>;
}

const SECTIONS = ['全部', '技术教学', '训练笔记', '商品评价', '装备评价', '商家评价', '赛事讨论', '场馆评价', '随笔吹水'];
const TYPE_LABEL = { note: '笔记', article: '长帖', video: '视频' } as const;
const SECTION_ROUTE: Record<string, string> = {
  技术教学: '/pages/coaching/index',
  训练笔记: '/pages/coaching/index',
  商品评价: '/pages/shop/index',
  装备评价: '/pages/shop/index',
  商家评价: '/pages/shop/index',
  赛事讨论: '/pages/tournament/index',
  场馆评价: '/pages/venue/index',
};

export default function CommunityPage() {
  const [section, setSection] = useState('全部');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [selected, setSelected] = useState<CommunityPost | null>(null);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentCursor, setCommentCursor] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [reward, setReward] = useState<RewardState | null>(null);
  const [loading, setLoading] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftSection, setDraftSection] = useState('训练笔记');
  const [draftType, setDraftType] = useState<'note' | 'article' | 'video'>('note');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftMedia, setDraftMedia] = useState('');
  const initialPostId = useRef<number | null>(null);

  useShareAppMessage(() => ({
    title: selected?.title || '羽球论坛｜技术、装备、赛事都能聊',
    path: selected ? `/pages/community/index?id=${selected.id}` : '/pages/community/index',
  }));

  useLoad((params) => {
    if (typeof params.section === 'string') setSection(decodeURIComponent(params.section));
    if (params.id) initialPostId.current = Number(params.id);
  });

  const loadPosts = async (nextSection = section) => {
    setLoading(true);
    try {
      const response = await Network.request({
        url: '/api/community/posts',
        method: 'GET',
        data: { section: nextSection === '全部' ? undefined : nextSection, limit: 80 },
      });
      const list = (response as { data: CommunityPost[] }).data ?? [];
      setPosts(list);
      const targetId = initialPostId.current;
      if (targetId) {
        const target = list.find((post) => post.id === targetId);
        if (target) void openPost(target);
        initialPostId.current = null;
      }
    } catch {
      setPosts([]);
      void Taro.showToast({ title: '论坛内容加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const loadReward = async () => {
    try {
      const response = await Network.request({ url: '/api/community/rewards', method: 'GET' });
      setReward((response as { data: RewardState }).data);
    } catch {
      setReward(null);
    }
  };

  useDidShow(() => { void loadPosts(); void loadReward(); });

  const chooseSection = (value: string) => {
    setSection(value);
    setSelected(null);
    void loadPosts(value);
  };

  const loadComments = async (postId: number, beforeId?: number) => {
    try {
      const response = await Network.request({
        url: `/api/community/posts/${postId}/comments`,
        method: 'GET',
        data: { limit: 20, before_id: beforeId },
      });
      const page = (response as { data: CursorPage<CommunityComment> }).data;
      setComments((current) => beforeId ? uniqueById([...page.items, ...current]) : page.items);
      setCommentCursor(page.nextCursor);
    } catch {
      if (!beforeId) setComments([]);
      void Taro.showToast({ title: '评论加载失败', icon: 'none' });
    }
  };

  const openPost = async (post: CommunityPost) => {
    setSelected(post);
    setCommentCursor(null);
    await loadComments(post.id);
  };

  const like = async (post: CommunityPost) => {
    try {
      const response = await Network.request({ url: `/api/community/posts/${post.id}/like`, method: 'POST' });
      const updated = (response as { data: CommunityPost }).data;
      setPosts((current) => current.map((item) => item.id === updated.id ? updated : item));
      if (selected?.id === updated.id) setSelected(updated);
    } catch {
      void Taro.showToast({ title: '点赞失败', icon: 'none' });
    }
  };

  const addComment = async () => {
    if (!selected || !commentText.trim()) return;
    try {
      await Network.request({
        url: `/api/community/posts/${selected.id}/comments`,
        method: 'POST',
        data: { author_name: '羽球用户', body: commentText.trim() },
      });
      setCommentText('');
      await openPost({ ...selected, comment_count: selected.comment_count + 1 });
      await loadReward();
      void Taro.showToast({ title: '评论已发布 · +2 积分', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '评论发布失败', icon: 'none' });
    }
  };

  const publish = async () => {
    if (!draftTitle.trim() || !draftBody.trim()) {
      void Taro.showToast({ title: '请填写标题和正文', icon: 'none' });
      return;
    }
    try {
      await Network.request({
        url: '/api/community/posts',
        method: 'POST',
        data: {
          author_name: '羽球用户',
          section: draftSection,
          content_type: draftType,
          title: draftTitle.trim(),
          body: draftBody.trim(),
          media_url: draftType === 'video' ? draftMedia.trim() : '',
          level: '全部水平',
          tags: draftSection,
          source_route: SECTION_ROUTE[draftSection] || '/pages/community/index',
        },
      });
      setComposeOpen(false);
      setDraftTitle('');
      setDraftBody('');
      setDraftMedia('');
      setSection('全部');
      await loadPosts('全部');
      await loadReward();
      void Taro.showToast({ title: '发布成功 · +10 积分', icon: 'success' });
    } catch {
      void Taro.showToast({ title: '发布失败', icon: 'none' });
    }
  };

  const openChat = (post: CommunityPost) => {
    void Taro.navigateTo({
      url: `/pages/chat/index?peer=${encodeURIComponent(post.author_id)}&name=${encodeURIComponent(post.author_name)}&douyin=${encodeURIComponent(post.douyin_id || '')}`,
    });
  };

  if (selected) {
    const tags = selected.tags.split(/[,，]/).filter(Boolean);
    return (
      <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
        <Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回论坛</Text></Button>
        <Card className="mt-3">
          <CardHeader>
            <View className="flex items-center gap-3"><Avatar size="lg"><AvatarFallback>{[...selected.author_name][0]}</AvatarFallback></Avatar><View className="min-w-0 flex-1"><CardTitle className="font-black">{selected.author_name}</CardTitle><CardDescription>{selected.section} · {TYPE_LABEL[selected.content_type]}</CardDescription></View><Badge variant="secondary">+{selected.reward_points} 积分</Badge></View>
            <CardTitle className="mt-3 text-xl font-black leading-7">{selected.title}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4"><Text className="text-sm leading-7">{selected.body}</Text><View className="flex flex-wrap gap-2">{tags.map((tag) => <Badge key={tag} variant="outline">#{tag}</Badge>)}</View>{selected.content_type === 'video' ? <View className="flex h-48 items-center justify-center rounded-xl bg-muted"><Text className="text-4xl">▶️</Text></View> : null}</CardContent>
          <CardFooter className="grid grid-cols-3 gap-2"><Button size="sm" variant="secondary" onClick={() => void like(selected)}><Text>赞 {selected.like_count}</Text></Button><Button size="sm" variant="outline" onClick={() => openChat(selected)}><Text>私聊作者</Text></Button><Button size="sm" variant="outline" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享</Text></Button></CardFooter>
        </Card>

        {selected.source_route !== '/pages/community/index' ? <Card className="mt-4"><CardHeader><CardTitle className="font-black">所属独立板块</CardTitle><CardDescription>论坛帖子与技术、装备、赛事等板块互通。</CardDescription></CardHeader><CardFooter className="justify-end"><Button size="sm" onClick={() => void Taro.navigateTo({ url: selected.source_route })}><Text>进入对应板块 →</Text></Button></CardFooter></Card> : null}

        <Card className="mt-4">
          <CardHeader><CardTitle className="font-black">球友讨论 {selected.comment_count}</CardTitle><CardDescription>围绕技术与体验交流，避免无依据攻击。</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Field><FieldLabel><Text>发表评论</Text></FieldLabel><Textarea value={commentText} onInput={(event) => setCommentText(event.detail.value)} placeholder="说说你的实际体验或技术判断" /></Field>
            <Button onClick={() => void addComment()}><Text>发布评论 · +2 积分</Text></Button>
            {commentCursor ? <Button size="sm" variant="outline" onClick={() => void loadComments(selected.id, commentCursor)}><Text>加载更早评论</Text></Button> : null}
            {comments.map((comment) => <View key={comment.id} className="rounded-lg bg-muted p-3"><Text className="block text-xs font-bold">{comment.author_name}</Text><Text className="mt-1 block text-sm text-muted-foreground">{comment.body}</Text></View>)}
            {!comments.length ? <Text className="py-4 text-center text-xs text-muted-foreground">还没有评论</Text> : null}
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <View className="dark sport-page min-h-screen bg-background pb-28 text-foreground">
      <View className="px-4 pb-3 pt-4">
        <View className="flex items-end justify-between"><View><Text className="block text-xl font-black">羽球论坛</Text><Text className="mt-0.5 block text-xs text-muted-foreground">技术优先，装备、赛事与随笔都能聊</Text></View><Button size="sm" onClick={() => setComposeOpen(true)}><Text>＋ 发布</Text></Button></View>
        {reward ? <Card className="mt-4" size="sm"><CardHeader><View className="flex items-start justify-between gap-3"><View><CardTitle className="font-black">我的社区积分 {reward.points}</CardTitle><CardDescription>{reward.postCount} 帖 · {reward.commentCount} 次讨论 · 下一级 {reward.nextLevelAt}</CardDescription></View><Badge>奖励机制</Badge></View></CardHeader><CardContent className="flex flex-wrap gap-2">{reward.rules.map((rule) => <Badge key={rule.action} variant="outline">{rule.action} {rule.points > 0 ? '+' : ''}{rule.points}</Badge>)}</CardContent></Card> : null}
      </View>

      <ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap border-y border-border px-4 py-3"><View className="flex gap-2">{SECTIONS.map((item) => <Badge key={item} variant={section === item ? 'default' : 'secondary'} onClick={() => chooseSection(item)}>{item}</Badge>)}</View></ScrollView>

      <View className="flex flex-col gap-3 px-4 py-4">
        {posts.map((post) => (
          <Card key={post.id} onClick={() => void openPost(post)} hoverClass="scale-[0.99] opacity-90">
            <CardHeader><View className="flex items-center gap-3"><Avatar><AvatarFallback>{[...post.author_name][0]}</AvatarFallback></Avatar><View className="min-w-0 flex-1"><CardTitle className="text-sm font-bold">{post.author_name}</CardTitle><CardDescription className="text-xs">{post.section} · {post.level}</CardDescription></View><Badge variant="outline">{TYPE_LABEL[post.content_type]}</Badge></View><CardTitle className="mt-2 text-lg font-black leading-6">{post.title}</CardTitle><CardDescription className="line-clamp-2 leading-5">{post.body}</CardDescription></CardHeader>
            {post.content_type === 'video' ? <CardContent><View className="flex h-36 items-center justify-center rounded-xl bg-muted"><Text className="text-4xl">▶️</Text></View></CardContent> : null}
            <CardFooter className="justify-between"><View className="flex gap-3"><Text className="text-xs text-muted-foreground">赞 {post.like_count}</Text><Text className="text-xs text-muted-foreground">评 {post.comment_count}</Text></View><Text className="text-xs font-bold text-primary">进入讨论 →</Text></CardFooter>
          </Card>
        ))}
        {loading ? <><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></> : null}
        {!loading && !posts.length ? <Empty><EmptyHeader><EmptyMedia variant="icon"><Text>💬</Text></EmptyMedia><EmptyTitle><Text>这个板块还没有帖子</Text></EmptyTitle><EmptyDescription><Text>发布第一篇内容，同时获得社区积分。</Text></EmptyDescription></EmptyHeader></Empty> : null}
      </View>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="mx-4 max-h-[88vh] overflow-y-auto">
          <DialogHeader><DialogTitle><Text>发布到羽球论坛</Text></DialogTitle><DialogDescription><Text>教学、笔记和视频会同步出现在对应独立板块。</Text></DialogDescription></DialogHeader>
          <FieldGroup className="gap-3">
            <Field><FieldLabel><Text>内容形式</Text></FieldLabel><ToggleGroup value={draftType} onValueChange={(value) => value && setDraftType(value as typeof draftType)} variant="outline" spacing={1}>{(['note', 'article', 'video'] as const).map((item) => <ToggleGroupItem key={item} value={item} size="sm"><Text>{TYPE_LABEL[item]}</Text></ToggleGroupItem>)}</ToggleGroup></Field>
            <Field><FieldLabel><Text>板块</Text></FieldLabel><ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap"><View className="flex gap-2">{SECTIONS.filter((item) => item !== '全部').map((item) => <Badge key={item} variant={draftSection === item ? 'default' : 'secondary'} onClick={() => setDraftSection(item)}>{item}</Badge>)}</View></ScrollView></Field>
            <Field><FieldLabel><Text>标题</Text></FieldLabel><Input value={draftTitle} onInput={(event) => setDraftTitle(event.detail.value)} placeholder="把最有价值的信息写在标题里" /></Field>
            <Field><FieldLabel><Text>正文</Text></FieldLabel><Textarea value={draftBody} onInput={(event) => setDraftBody(event.detail.value)} placeholder="写下技术要点、真实体验或观点依据" /><FieldDescription><Text>发布优质帖子 +10 积分。</Text></FieldDescription></Field>
            {draftType === 'video' ? <Field><FieldLabel><Text>视频地址</Text></FieldLabel><Input value={draftMedia} onInput={(event) => setDraftMedia(event.detail.value)} placeholder="可填写抖音开放 API 返回的视频地址" /><FieldDescription><Text>未配置抖音视频 API 时也可先发布文字说明。</Text></FieldDescription></Field> : null}
          </FieldGroup>
          <DialogFooter><Button variant="outline" onClick={() => setComposeOpen(false)}><Text>取消</Text></Button><Button onClick={() => void publish()}><Text>发布</Text></Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <SportBottomNav active="community" />
    </View>
  );
}
