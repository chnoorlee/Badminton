import { Text, View } from '@tarojs/components';
import Taro, { useLoad } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

interface SearchItem {
  id: string;
  kind: 'venue' | 'event' | 'product' | 'player' | 'coaching' | 'community';
  title: string;
  subtitle: string;
  badge: string;
  route: string;
}

interface SearchResponse {
  query: string;
  total: number;
  groups: Array<{ key: string; label: string; items: SearchItem[] }>;
  hot: string[];
}

const KIND_ICON: Record<SearchItem['kind'], string> = {
  venue: '📍',
  event: '📅',
  product: '🎒',
  player: '🏆',
  coaching: '🎓',
  community: '💬',
};

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = useCallback(async (value: string) => {
    const normalized = value.trim();
    setLoading(true);
    setError('');
    try {
      const response = await Network.request({
        url: `/api/search?q=${encodeURIComponent(normalized)}`,
        method: 'GET',
      });
      setData((response as { data: SearchResponse }).data);
    } catch {
      setData(null);
      setError('暂时无法连接搜索服务，请稍后再试');
    } finally {
      setLoading(false);
    }
  }, []);

  useLoad((params) => {
    const initial = typeof params.q === 'string' ? decodeURIComponent(params.q) : '';
    setQuery(initial);
    void search(initial);
  });

  const open = (item: SearchItem) => {
    void Taro.navigateTo({ url: item.route });
  };

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
      <View className="flex gap-2">
        <Input
          value={query}
          onInput={(event) => setQuery(event.detail.value)}
          onConfirm={() => search(query)}
          confirmType="search"
          placeholder="输入关键词"
          className="flex-1"
        />
        <Button size="lg" onClick={() => search(query)}>
          <Text>搜索</Text>
        </Button>
      </View>

      {loading ? (
        <View className="mt-6 flex flex-col gap-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-20 w-full rounded-xl" />
          ))}
        </View>
      ) : null}

      {!loading && error ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>搜索服务未连接</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      {!loading && data ? (
        <View className="mt-6 flex flex-col gap-7">
          {!data.query && data.hot.length ? (
            <View className="flex flex-col gap-2">
              <Text className="text-sm font-bold">热门搜索</Text>
              <View className="flex flex-wrap gap-2">
                {data.hot.map((keyword) => (
                  <Badge
                    key={keyword}
                    variant="secondary"
                    onClick={() => {
                      setQuery(keyword);
                      void search(keyword);
                    }}
                  >
                    {keyword}
                  </Badge>
                ))}
              </View>
            </View>
          ) : null}

          {data.groups.filter((group) => group.items.length).map((group) => (
            <View key={group.key} className="flex flex-col gap-3">
              <View className="flex items-center justify-between">
                <Text className="text-base font-black">{group.label}</Text>
                <Text className="text-xs text-muted-foreground">{group.items.length} 条</Text>
              </View>
              <View className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <Card
                    key={`${item.kind}-${item.id}`}
                    size="sm"
                    onClick={() => open(item)}
                    hoverClass="scale-[0.99] opacity-90"
                  >
                    <CardHeader>
                      <View className="flex items-center gap-3">
                        <View className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                          <Text className="text-xl">{KIND_ICON[item.kind]}</Text>
                        </View>
                        <View className="min-w-0 flex-1">
                          <CardTitle className="font-bold">{item.title}</CardTitle>
                          <CardDescription className="mt-0.5 truncate text-xs">
                            {item.subtitle}
                          </CardDescription>
                        </View>
                        <CardAction>
                          <Badge variant="outline">{item.badge}</Badge>
                        </CardAction>
                      </View>
                    </CardHeader>
                  </Card>
                ))}
              </View>
            </View>
          ))}

          {data.query && data.total === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>没有找到“{data.query}”</CardTitle>
                <CardDescription>换个球馆名、球员名、装备型号或技术动作试试。</CardDescription>
              </CardHeader>
            </Card>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
