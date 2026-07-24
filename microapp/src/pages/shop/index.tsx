import { Image, ScrollView, Swiper, SwiperItem, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Network } from '@/network';

interface Catalog { key: string; label: string; count: number }

interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  orig_price?: number;
  play_style?: string;
  weight_class?: string;
  level?: string;
  rating?: number;
  sales?: number;
  image_url?: string;
  source_url?: string;
  douyin_url?: string;
  spec_json?: string;
  [key: string]: unknown;
}

const STYLE_OPTIONS = ['进攻型', '速度型', '全能型', '防守型'];
const BUDGET_OPTIONS = [500, 1000, 1500, 2500];

export default function ShopPage() {
  const [catalog, setCatalog] = useState<Catalog[]>([]);
  const [active, setActive] = useState('racket');
  const [items, setItems] = useState<Product[]>([]);
  const [brand, setBrand] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [playStyle, setPlayStyle] = useState('');
  const [budget, setBudget] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initial = useRef<{ id: number | null; category: string }>({ id: null, category: 'racket' });

  useLoad((params) => {
    initial.current = {
      id: params.id ? Number(params.id) : null,
      category: typeof params.category === 'string' ? params.category : 'racket',
    };
    setActive(initial.current.category);
  });

  useShareAppMessage(() => ({
    title: selected ? `${selected.name}｜羽球装备推荐` : '羽球门户｜按打法选装备',
    path: selected ? `/pages/shop/index?category=${active}&id=${selected.id}` : '/pages/shop/index',
  }));

  const loadItems = async (category: string) => {
    setLoading(true);
    setError('');
    setBrand('');
    try {
      const response = await Network.request({ url: `/api/shop/${category}`, method: 'GET' });
      const list = (response as { data: Product[] }).data ?? [];
      setItems(list);
      const target = list.find((product) => product.id === initial.current.id);
      if (target) {
        initial.current.id = null;
        void openProduct(target, category);
      }
    } catch {
      setItems([]);
      setError('商品数据加载失败');
    } finally {
      setLoading(false);
    }
  };

  useDidShow(() => {
    Network.request({ url: '/api/shop/catalog', method: 'GET' })
      .then((response) => setCatalog((response as { data: Catalog[] }).data ?? []))
      .catch(() => setCatalog([]));
    void loadItems(initial.current.category || active);
  });

  const changeCategory = (category: string) => {
    setActive(category);
    setSelected(null);
    void loadItems(category);
  };

  const openProduct = async (product: Product, category = active) => {
    setLoading(true);
    try {
      const response = await Network.request({ url: `/api/shop/${category}/${product.id}`, method: 'GET' });
      setSelected((response as { data: Product }).data ?? product);
    } catch {
      setSelected(product);
    } finally {
      setLoading(false);
    }
  };

  const recommend = async () => {
    setActive('racket');
    setBrand('');
    setSelected(null);
    setLoading(true);
    try {
      const response = await Network.request({
        url: '/api/shop/recommend/rackets',
        method: 'GET',
        data: { play_style: playStyle || undefined, budget },
      });
      setItems((response as { data: Product[] }).data ?? []);
    } catch {
      setError('暂时无法生成推荐');
    } finally {
      setLoading(false);
    }
  };

  const buy = async (product: Product) => {
    const schema = product.douyin_url ?? '';
    const appId = schema.match(/app_id=([^&]+)/)?.[1];
    const path = schema.match(/path=([^&]+)/)?.[1];
    if (appId && appId !== 'DEMO') {
      try {
        await Taro.navigateToMiniProgram({ appId, path: path ? decodeURIComponent(path) : undefined });
        return;
      } catch {
        // Fall through to the source link when the shop app is unavailable.
      }
    }
    if (product.source_url) {
      await Taro.setClipboardData({ data: product.source_url });
      await Taro.showModal({
        title: '商品链接已复制',
        content: '该商品尚未绑定正式抖音小店，已复制品牌官方商品链接。',
        showCancel: false,
      });
      return;
    }
    void Taro.showToast({ title: '该商品暂未开放购买', icon: 'none' });
  };

  const brands = [...new Set(items.map((item) => item.brand))].filter(Boolean);
  const shown = brand ? items.filter((item) => item.brand === brand) : items;

  if (selected) {
    let specs: Record<string, unknown> = {};
    try { specs = selected.spec_json ? JSON.parse(selected.spec_json) as Record<string, unknown> : {}; } catch { specs = {}; }
    const images = Array.isArray(specs._images) ? specs._images.filter((item): item is string => typeof item === 'string').slice(0, 5) : [];
    const specEntries = Object.entries(specs).filter(([key, value]) => key !== '_images' && typeof value !== 'object').slice(0, 10);
    return (
      <View className="dark min-h-screen bg-background pb-24 text-foreground">
        <View className="px-4 pt-4"><Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回装备列表</Text></Button></View>
        {images.length ? (
          <Swiper indicatorDots circular className="mt-2 h-72 bg-white">
            {images.map((src) => <SwiperItem key={src}><Image src={src} mode="aspectFit" className="h-full w-full" /></SwiperItem>)}
          </Swiper>
        ) : (
          <View className="mx-4 mt-3 flex h-48 items-center justify-center rounded-xl bg-muted"><Text className="text-6xl">🏸</Text></View>
        )}
        <View className="flex flex-col gap-4 px-4 pt-4">
          <Card>
            <CardHeader><View className="flex items-start justify-between gap-3"><View className="flex-1"><Badge variant="secondary">{selected.brand}</Badge><CardTitle className="mt-2 text-lg font-black leading-6">{selected.name}</CardTitle><CardDescription className="mt-1">{selected.play_style || selected.level || '专业羽球装备'} · 销量 {selected.sales || 0}</CardDescription></View><View><Text className="block text-xl font-black text-primary">¥{selected.price}</Text>{selected.orig_price && selected.orig_price > selected.price ? <Text className="block text-xs text-muted-foreground line-through">¥{selected.orig_price}</Text> : null}</View></View></CardHeader>
          </Card>
          <Card>
            <CardHeader><CardTitle className="font-black">装备参数</CardTitle><CardDescription>参数来自品牌与商品数据源</CardDescription></CardHeader>
            <CardContent className="flex flex-col gap-2">
              {specEntries.map(([key, value]) => <View key={key} className="flex justify-between gap-3 border-b border-border pb-2"><Text className="text-sm text-muted-foreground">{key}</Text><Text className="max-w-[65%] text-right text-sm">{String(value).replace(/&nbsp;/g, ' ')}</Text></View>)}
              {!specEntries.length ? <Text className="text-sm text-muted-foreground">暂无更多参数</Text> : null}
            </CardContent>
          </Card>
          <Card><CardHeader><CardTitle className="font-black">选购建议</CardTitle><CardDescription>{selected.play_style ? `适合${selected.play_style}打法；` : ''}购买前建议确认重量、手柄尺寸与穿线磅数。</CardDescription></CardHeader></Card>
        </View>
        <View className="fixed inset-x-0 bottom-0 flex gap-2 border-t border-border bg-background p-4"><Button variant="outline" className="flex-1" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享</Text></Button><Button className="flex-[2]" onClick={() => void buy(selected)}><Text>去购买</Text></Button></View>
      </View>
    );
  }

  return (
    <View className="dark min-h-screen bg-background px-4 py-4 text-foreground">
      <View><Text className="block text-xl font-black">装备选购</Text><Text className="mt-0.5 block text-xs text-muted-foreground">按品牌、打法与预算，选对你的装备</Text></View>
      <Card className="mt-4">
        <CardHeader><CardTitle className="font-black">智能选拍</CardTitle><CardDescription>选择打法和最高预算，快速缩小范围。</CardDescription></CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!playStyle ? 'default' : 'secondary'} onClick={() => setPlayStyle('')}>不限打法</Badge>{STYLE_OPTIONS.map((style) => <Badge key={style} variant={playStyle === style ? 'default' : 'secondary'} onClick={() => setPlayStyle(style)}>{style}</Badge>)}</View></ScrollView>
          <ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap"><View className="flex gap-2 pb-1">{BUDGET_OPTIONS.map((value) => <Badge key={value} variant={budget === value ? 'default' : 'secondary'} onClick={() => setBudget(value)}>¥{value} 内</Badge>)}</View></ScrollView>
          <Button onClick={() => void recommend()}><Text>生成推荐清单</Text></Button>
        </CardContent>
      </Card>

      <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1">{catalog.map((categoryItem) => <Badge key={categoryItem.key} variant={active === categoryItem.key ? 'default' : 'secondary'} onClick={() => changeCategory(categoryItem.key)}>{categoryItem.label} {categoryItem.count}</Badge>)}</View></ScrollView>
      {brands.length ? <ScrollView scrollX enhanced showScrollbar={false} className="mt-3 whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!brand ? 'default' : 'secondary'} onClick={() => setBrand('')}>全部品牌</Badge>{brands.map((brandItem) => <Badge key={brandItem} variant={brand === brandItem ? 'default' : 'secondary'} onClick={() => setBrand(brandItem)}>{brandItem}</Badge>)}</View></ScrollView> : null}

      <View className="mt-4 grid grid-cols-2 gap-3">
        {shown.slice(0, 60).map((product) => (
          <Card key={product.id} size="sm" onClick={() => void openProduct(product)} hoverClass="scale-[0.98] opacity-90">
            <CardHeader><View className="flex h-24 items-center justify-center rounded-xl bg-muted"><Text className="text-4xl">🏸</Text></View><CardTitle className="mt-2 line-clamp-2 font-bold leading-5">{product.name}</CardTitle><CardDescription className="truncate text-xs">{product.brand}{product.play_style ? ` · ${product.play_style}` : ''}</CardDescription></CardHeader>
            <CardFooter className="justify-between"><Text className="text-base font-black text-primary">¥{product.price}</Text><Badge variant="outline">详情</Badge></CardFooter>
          </Card>
        ))}
      </View>
      {loading ? <View className="mt-4 grid grid-cols-2 gap-3"><Skeleton className="h-48 w-full" /><Skeleton className="h-48 w-full" /></View> : null}
      {!loading && error ? <Card className="mt-4"><CardHeader><CardTitle>装备加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void loadItems(active)}><Text>重新加载</Text></Button></CardHeader></Card> : null}
      {!loading && !error && !shown.length ? <Card className="mt-4"><CardHeader><CardTitle>暂无匹配装备</CardTitle><CardDescription>调整品牌、打法或预算后再试。</CardDescription></CardHeader></Card> : null}
    </View>
  );
}
