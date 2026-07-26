import { ScrollView, Text, View } from '@tarojs/components';
import Taro, { useLoad } from '@tarojs/taro';
import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Network } from '@/network';

interface Message { id: number; sender_id: string; recipient_id: string; body: string; created_ts: number; is_mine: number }
interface CursorPage<T> { items: T[]; nextCursor: number | null }
const uniqueById = <T extends { id: number }>(items: T[]) => [...new Map(items.map((item) => [item.id, item])).values()];

export default function ChatPage() {
  const [peerId, setPeerId] = useState('');
  const [peerName, setPeerName] = useState('球友');
  const [douyinId, setDouyinId] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageCursor, setMessageCursor] = useState<number | null>(null);
  const [body, setBody] = useState('');
  const [scrollTarget, setScrollTarget] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);

  const loadMessages = async (nextPeerId: string, beforeId?: number) => {
    if (beforeId) setLoadingHistory(true);
    try {
      const response = await Network.request({
        url: `/api/community/messages/${encodeURIComponent(nextPeerId)}`,
        method: 'GET',
        data: { limit: 30, before_id: beforeId },
      });
      const page = (response as { data: CursorPage<Message> }).data;
      setMessages((current) => beforeId ? uniqueById([...page.items, ...current]) : page.items);
      setMessageCursor(page.nextCursor);
      if (!beforeId) {
        const latest = page.items[page.items.length - 1];
        setScrollTarget(latest ? `message-${latest.id}` : '');
      }
    } catch {
      if (!beforeId) setMessages([]);
      void Taro.showToast({ title: '聊天记录加载失败', icon: 'none' });
    } finally {
      if (beforeId) setLoadingHistory(false);
    }
  };

  useLoad((params) => {
    const nextPeer = decodeURIComponent(params.peer || '');
    setPeerId(nextPeer);
    setPeerName(decodeURIComponent(params.name || '球友'));
    setDouyinId(decodeURIComponent(params.douyin || ''));
    if (nextPeer) void loadMessages(nextPeer);
  });

  const send = async () => {
    if (!peerId || !body.trim() || sending) return;
    setSending(true);
    try {
      await Network.request({
        url: `/api/community/messages/${encodeURIComponent(peerId)}`,
        method: 'POST',
        data: { body: body.trim() },
      });
      setBody('');
      await loadMessages(peerId);
    } catch {
      void Taro.showToast({ title: '消息发送失败', icon: 'none' });
    } finally {
      setSending(false);
    }
  };

  const goBack = async () => {
    try {
      await Taro.navigateBack();
    } catch {
      await Taro.redirectTo({ url: '/pages/community/index' });
    }
  };

  const addDouyinFriend = async () => {
    if (!douyinId) {
      void Taro.showToast({ title: '对方暂未公开抖音号', icon: 'none' });
      return;
    }
    await Taro.setClipboardData({ data: douyinId });
    await Taro.showModal({
      title: '抖音号已复制',
      content: `抖音号：${douyinId}\n受平台权限限制，小程序不能代替你直接发送好友申请，请到抖音粘贴搜索。`,
      showCancel: false,
    });
  };

  return (
    <View className="dark sport-page flex h-screen flex-col bg-background p-4 text-foreground">
      <Button variant="ghost" size="sm" className="mb-2 self-start" onClick={() => void goBack()}><Text>← 返回社区</Text></Button>
      <Card>
        <CardHeader><View className="flex items-center gap-3"><Avatar size="lg"><AvatarFallback>{[...peerName][0]}</AvatarFallback></Avatar><View className="min-w-0 flex-1"><CardTitle className="font-black">{peerName}</CardTitle><CardDescription>{douyinId ? `抖音号 ${douyinId}` : '未公开抖音号'}</CardDescription></View><Button size="sm" variant="outline" onClick={() => void addDouyinFriend()}><Text>加抖音好友</Text></Button></View></CardHeader>
      </Card>
      <ScrollView scrollY enhanced scrollAnchoring scrollWithAnimation scrollIntoView={scrollTarget} className="mt-4 min-h-0 flex-1">
        <View className="flex flex-col gap-3 pb-4">
          {messageCursor ? <Button size="sm" variant="outline" className="self-center" disabled={loadingHistory} onClick={() => void loadMessages(peerId, messageCursor)}><Text>{loadingHistory ? '加载中…' : '加载更早消息'}</Text></Button> : null}
          {!messages.length ? <Empty className="min-h-48"><EmptyHeader><EmptyMedia variant="icon"><Text>💬</Text></EmptyMedia><EmptyTitle><Text>从羽球话题开始聊</Text></EmptyTitle><EmptyDescription><Text>可以继续讨论帖子，也可以约一场球。</Text></EmptyDescription></EmptyHeader></Empty> : null}
          {messages.map((message) => {
            const mine = Boolean(message.is_mine);
            return <View id={`message-${message.id}`} key={message.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}><View className={cn('max-w-[78%] rounded-xl px-3 py-2', mine ? 'bg-primary text-primary-foreground' : 'bg-muted')}><Text className="text-sm">{message.body}</Text></View></View>;
          })}
        </View>
      </ScrollView>
      <View className="flex gap-2 border-t border-border pt-3"><Input value={body} onInput={(event) => setBody(event.detail.value)} onConfirm={() => void send()} confirmType="send" placeholder="发消息" disabled={sending} className="flex-1" /><Button size="lg" disabled={!body.trim() || sending} onClick={() => void send()}><Text>{sending ? '发送中…' : '发送'}</Text></Button></View>
      <Badge variant="outline" className="mt-2 self-center">聊天记录保存在当前服务端</Badge>
    </View>
  );
}
