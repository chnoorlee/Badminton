import { ScrollView, Text, Video, View } from '@tarojs/components';
import Taro, { useLoad, useShareAppMessage } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

type ContentType = 'venue' | 'coaching' | 'tournament' | 'shopping';

interface FeedCard {
  id: string;
  type: ContentType;
  title: string;
  summary: string;
  badge: string;
  metric: string;
  mediaType: 'video' | 'article' | 'product' | 'venue';
  mediaUrl?: string;
  coverUrl?: string;
  route: string;
  liked: boolean;
  favorited: boolean;
  commentCount: number;
}

interface FeedPageResponse {
  items: FeedCard[];
  nextCursor: number | null;
  total: number;
}

interface FeedComment {
  id: number;
  userId: string;
  body: string;
  createdTs: number;
}

const USER_ID = 'local-user';
const TYPE_META: Record<ContentType, { label: string; icon: string; color: string }> = {
  venue: { label: '本地球讯', icon: '📍', color: '#38bdf8' },
  coaching: { label: '训练新知', icon: '🎓', color: '#f472b6' },
  tournament: { label: '赛事快讯', icon: '🏆', color: '#a78bfa' },
  shopping: { label: '装备动态', icon: '🎒', color: '#ff8a3d' },
};

export default function FeedPage() {
  const [items, setItems] = useState<FeedCard[]>([]);
  const [query, setQuery] = useState('');
  const [activeType, setActiveType] = useState<ContentType | ''>('');
  const [nextCursor, setNextCursor] = useState<number | null>(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState('');
  const [comments, setComments] = useState<Record<string, FeedComment[]>>({});
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const expanded = items.find((item) => item.id === expandedId);

  useShareAppMessage(() => ({
    title: expanded?.title ?? '羽球新闻｜羽坛新鲜事',
    path: expanded?.route ?? '/pages/feed/index',
  }));

  const load = useCallback(async (
    reset: boolean,
    options?: { query?: string; type?: ContentType | '' },
  ) => {
    if (loading && !reset) return;
    const currentCursor = reset ? 0 : nextCursor;
    if (currentCursor == null) return;
    const nextQuery = options?.query ?? query;
    const nextType = options?.type ?? activeType;
    setLoading(true);
    setError('');
    try {
      const response = await Network.request({
        url: '/api/feed/content',
        method: 'GET',
        data: {
          cursor: currentCursor,
          limit: 8,
          query: nextQuery || undefined,
          type: nextType || undefined,
          userId: USER_ID,
        },
      });
      const data = (response as { data: FeedPageResponse }).data;
      setItems((current) => reset ? data.items : [...current, ...data.items]);
      setNextCursor(data.nextCursor);
    } catch {
      setError('新闻暂时没有加载出来，请确认本地服务已启动');
      if (reset) setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeType, loading, nextCursor, query]);

  useLoad((params) => {
    const initial = typeof params.q === 'string' ? decodeURIComponent(params.q) : '';
    setQuery(initial);
    void load(true, { query: initial });
  });

  const chooseType = (type: ContentType | '') => {
    setActiveType(type);
    setNextCursor(0);
    setExpandedId('');
    void load(true, { type });
  };

  const search = () => {
    setNextCursor(0);
    setExpandedId('');
    void load(true, { query });
  };

  const interact = async (card: FeedCard, action: 'like' | 'favorite') => {
    try {
      const response = await Network.request({
        url: `/api/feed/content/${card.id}/interact`,
        method: 'POST',
        data: { userId: USER_ID, action },
      });
      const state = (response as { data: { liked: boolean; favorited: boolean } }).data;
      setItems((current) => current.map((item) => item.id === card.id ? { ...item, ...state } : item));
    } catch {
      void Taro.showToast({ title: '操作未保存，请重试', icon: 'none' });
    }
  };

  const loadComments = async (card: FeedCard) => {
    if (expandedId !== card.id) setCommentText('');
    setExpandedId((current) => current === card.id ? '' : card.id);
    if (comments[card.id]) return;
    try {
      const response = await Network.request({
        url: `/api/feed/content/${card.id}/comments`,
        method: 'GET',
      });
      setComments((current) => ({ ...current, [card.id]: (response as { data: FeedComment[] }).data ?? [] }));
    } catch {
      setComments((current) => ({ ...current, [card.id]: [] }));
    }
  };

  const addComment = async (card: FeedCard) => {
    const body = commentText.trim();
    if (!body || commentSubmitting) return;
    setCommentSubmitting(true);
    try {
      await Network.request({
        url: `/api/feed/content/${card.id}/comments`,
        method: 'POST',
        data: { userId: USER_ID, body },
      });
      setCommentText('');
      setComments((current) => ({ ...current, [card.id]: [] }));
      setItems((current) => current.map((item) => item.id === card.id
        ? { ...item, commentCount: item.commentCount + 1 }
        : item));
      const response = await Network.request({
        url: `/api/feed/content/${card.id}/comments`,
        method: 'GET',
      });
      setComments((current) => ({ ...current, [card.id]: (response as { data: FeedComment[] }).data ?? [] }));
      setExpandedId(card.id);
    } catch {
      void Taro.showToast({ title: '评论发送失败', icon: 'none' });
    } finally {
      setCommentSubmitting(false);
    }
  };

  return (
    <View className="dark sport-page flex h-screen flex-col bg-background text-foreground">
      <View className="flex flex-col gap-3 border-b border-border px-4 pb-3 pt-4">
        <View className="flex items-center justify-between">
          <View>
            <Text className="block text-xl font-black">羽球新闻</Text>
            <Text className="mt-0.5 block text-xs text-muted-foreground">赛事快讯、训练新知与装备动态</Text>
          </View>
          <Badge variant="secondary">新闻精选</Badge>
        </View>
        <View className="flex gap-2">
          <Input
            value={query}
            onInput={(event) => setQuery(event.detail.value)}
            onConfirm={search}
            confirmType="search"
            placeholder="搜赛事、训练技巧或装备新品"
            className="flex-1"
          />
          <Button size="lg" onClick={search}><Text>搜索</Text></Button>
        </View>
        <ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap">
          <View className="flex gap-2 pb-1">
            <Badge variant={!activeType ? 'default' : 'secondary'} onClick={() => chooseType('')}>全部新闻</Badge>
            {(Object.keys(TYPE_META) as ContentType[]).map((type) => (
              <Badge
                key={type}
                variant={activeType === type ? 'default' : 'secondary'}
                onClick={() => chooseType(type)}
              >
                {TYPE_META[type].icon} {TYPE_META[type].label}
              </Badge>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        scrollY
        enhanced
        className="min-h-0 flex-1"
        refresherEnabled
        refresherTriggered={refreshing}
        onRefresherRefresh={() => {
          setRefreshing(true);
          setNextCursor(0);
          void load(true);
        }}
        onScrollToLower={() => void load(false)}
        lowerThreshold={160}
      >
        <View className="flex flex-col gap-3 px-4 py-4">
          {items.map((card) => {
            const meta = TYPE_META[card.type];
            const isExpanded = expandedId === card.id;
            return (
              <Card key={card.id} style={{ boxShadow: `0 12px 28px ${meta.color}0d` }}>
                <CardHeader>
                  <View className="flex items-center justify-between">
                    <Badge variant="secondary">{meta.icon} {card.badge}</Badge>
                    <Text className="text-xs font-semibold" style={{ color: meta.color }}>{card.metric}</Text>
                  </View>
                  <CardTitle className="mt-1 text-lg font-black leading-6">{card.title}</CardTitle>
                  <CardDescription className="leading-5">{card.summary}</CardDescription>
                </CardHeader>

                {isExpanded && card.mediaType === 'video' && card.mediaUrl ? (
                  <CardContent>
                    <Video src={card.mediaUrl} controls objectFit="contain" className="h-48 w-full overflow-hidden rounded-xl bg-black" />
                  </CardContent>
                ) : null}

                <CardContent className="flex gap-2">
                  <Button size="sm" variant={card.liked ? 'default' : 'secondary'} onClick={() => void interact(card, 'like')}><Text>{card.liked ? '已赞' : '点赞'}</Text></Button>
                  <Button size="sm" variant={card.favorited ? 'default' : 'secondary'} onClick={() => void interact(card, 'favorite')}><Text>{card.favorited ? '已收藏' : '收藏'}</Text></Button>
                  <Button size="sm" variant="ghost" onClick={() => void loadComments(card)}><Text>评论 {card.commentCount}</Text></Button>
                  <Button size="sm" variant="ghost" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享</Text></Button>
                </CardContent>

                {isExpanded ? (
                  <CardContent className="flex flex-col gap-2 border-t border-border pt-3">
                    <View className="flex gap-2">
                      <Input value={commentText} onInput={(event) => setCommentText(event.detail.value)} onConfirm={() => void addComment(card)} confirmType="send" placeholder="说说你的看法" disabled={commentSubmitting} className="flex-1" />
                      <Button size="lg" disabled={!commentText.trim() || commentSubmitting} onClick={() => void addComment(card)}><Text>{commentSubmitting ? '发送中…' : '发送'}</Text></Button>
                    </View>
                    {(comments[card.id] ?? []).map((comment) => (
                      <View key={comment.id} className="rounded-lg bg-muted px-3 py-2">
                        <Text className="block text-xs font-bold">球友</Text>
                        <Text className="mt-0.5 block text-sm text-muted-foreground">{comment.body}</Text>
                      </View>
                    ))}
                    {!(comments[card.id]?.length) ? <Text className="py-2 text-center text-xs text-muted-foreground">还没有评论，来坐沙发</Text> : null}
                  </CardContent>
                ) : null}

                <CardFooter className="justify-between">
                  <Button size="sm" variant="ghost" onClick={() => void loadComments(card)}><Text>{isExpanded ? '收起讨论' : '展开讨论'}</Text></Button>
                  <Button size="sm" onClick={() => void Taro.navigateTo({ url: card.route })}><Text>查看详情 →</Text></Button>
                </CardFooter>
              </Card>
            );
          })}

          {loading ? <View className="flex flex-col gap-3">{[0, 1].map((key) => <Skeleton key={key} className="h-40 w-full rounded-xl" />)}</View> : null}

          {!loading && error ? (
            <Card><CardHeader><CardTitle>新闻加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void load(true)}><Text>重新加载</Text></Button></CardHeader></Card>
          ) : null}

          {!loading && !error && !items.length ? (
            <Card><CardHeader><CardTitle>没有找到相关新闻</CardTitle><CardDescription>换个关键词，或切回“全部新闻”看看。</CardDescription></CardHeader></Card>
          ) : null}

          {!loading && items.length > 0 && nextCursor == null ? <Text className="py-4 text-center text-xs text-muted-foreground">今天的新闻看到这里啦</Text> : null}
        </View>
      </ScrollView>
    </View>
  );
}
