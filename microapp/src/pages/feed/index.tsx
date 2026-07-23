
/**
 * Feed 信息流卡片页 —— 核心「懂你卡片」体验。
 */
import { View, Text } from '@tarojs/components';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Network } from '@/network';

interface CardEntry {
  id: string; type: string; title: string;
  hook: { title: string; metric?: string };
  preview: { chips?: string[] };
  intentTag: string; expectedDwellMs: number;
}

const TAG: Record<string, string> = { shopping: '选购', tournament: '赛事', venue: '约球', coaching: '教学' };

export default function FeedPage() {
  const [feed, setFeed] = useState<CardEntry[]>([]);
  const [idx, setIdx] = useState(0);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');
  const enterAt = useRef(0);

  const active = feed[idx];

  const runDecide = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await Network.request({
        url: '/api/feed/decide', method: 'POST',
        data: { query: q, userId: 'anon', context: {} },
      });
      const data = (res as { data: { cards: CardEntry[]; mode: string; reason: string } }).data;
      setFeed(data.cards ?? []);
      setIdx(0);
      setNote(`${data.mode === 'direct' ? '直达' : '推荐'} · ${data.reason}`);
    } catch {
      setNote('服务端未连通，请先启动 server');
      setFeed([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void runDecide(''); }, [runDecide]);

  useEffect(() => {
    if (!active) return;
    enterAt.current = Date.now();
    return () => {
      const dwell = Date.now() - enterAt.current;
      Network.request({
        url: '/api/feed/feedback', method: 'POST',
        data: { userId: 'anon', cardId: active.id, cardType: active.type,
          action: dwell < 1500 ? 'fast_skip' : 'ignore', dwellMs: dwell,
          consumption: Math.min(dwell / active.expectedDwellMs, 1) },
      }).catch(() => {});
    };
  }, [active]);

  const jumpTo = (target: number) => { setIdx(target); };

  return (
    <View className="min-h-screen bg-[#0E0E10] p-4">
      <View className="flex gap-2 mb-3">
        <Input
          value={query}
          onInput={(e) => setQuery(e.detail.value)}
          placeholder="搜:买进攻拍 / 练杀球 / 今晚订场"
          className="flex-1"
        />
        <Button
          onClick={() => { void runDecide(query); }}
          className="rounded-lg px-4 text-sm font-bold text-white"
          style={{ background: '#FF2D2D' }}
        >
          搜
        </Button>
      </View>

      {loading ? (
        <Text className="block py-10 text-center text-sm text-white/50">决策中…</Text>
      ) : active ? (
        <View className="relative flex flex-col gap-3 overflow-hidden rounded-2xl p-4"
          style={{ background: '#1a1a1f' }}>
          <View className="absolute inset-y-0 left-0 w-[5px]" style={{ background: '#FF2D2D' }} />
          <View className="flex flex-col gap-1.5 ml-2">
            <Text className="self-start rounded bg-[#FF2D2D] px-2 py-0.5 text-xs font-extrabold text-white">
              {TAG[active.type] ?? active.type} · {active.intentTag === 'direct' ? '为你直达' : '推荐'}
            </Text>
            <Text className="text-xl font-extrabold text-white">{active.hook.title}</Text>
            {active.hook.metric ? (
              <Text className="text-3xl font-black text-[#FF2D2D]">{active.hook.metric}</Text>
            ) : null}
          </View>
          {(active.preview?.chips?.length ?? 0) > 0 ? (
            <View className="flex flex-wrap gap-1.5 border-t border-white/10 pt-3 ml-2">
              {(active.preview?.chips ?? []).map((c: string) => (
                <Text key={c} className="rounded-full border border-white/20 px-2 py-0.5 text-xs font-bold text-white/70">{c}</Text>
              ))}
            </View>
          ) : null}
          <Button className="mt-1 h-11 rounded-xl text-sm font-extrabold text-white"
            style={{ background: '#FF2D2D' }}>
            进小程序看详情 ↗
          </Button>
        </View>
      ) : (
        <Text className="block py-10 text-center text-sm text-white/50">暂无卡片</Text>
      )}

      {feed.length > 1 ? (
        <View className="mt-4">
          <Text className="block text-xs text-white/40 mb-2">相关卡片 · 全互通</Text>
          <View className="flex flex-wrap gap-2">
            {feed.map((c, i) => i === idx ? null : (
              <Button key={c.id} onClick={() => jumpTo(i)}
                className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">
                {TAG[c.type] ?? c.type}: {c.hook.title}
              </Button>
            ))}
          </View>
        </View>
      ) : null}

      {note ? <Text className="block mt-3 text-center text-xs text-white/30">{note}</Text> : null}
    </View>
  );
}
