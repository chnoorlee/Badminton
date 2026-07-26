import { Image, ScrollView, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useLoad, useShareAppMessage } from '@tarojs/taro';
import { useRef, useState } from 'react';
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

interface Catalog { key: string; label: string; count: number }
interface Product { id: number; name: string; brand: string; price: number; orig_price?: number; play_style?: string; weight_class?: string; level?: string; rating?: number; sales?: number; image_url?: string; spec_json?: string; [key: string]: unknown }
interface Configuration { level: string; tension: string; reason: string; racket?: Product; string?: Product; shoe?: Product }
interface ScoreCard { dimensions: Array<{ key: string; label: string; score: number | null; evidence: string }>; overall: number | null; evidenceCoverage: number; reviewCount: number; userAverage: number; method: string; sponsoredWeight: number }
interface Review { id: number; author_name: string; score: number; body: string; created_ts: number }

const STYLE_OPTIONS = ['进攻型', '速度型', '全能型', '防守型'];
const BUDGET_OPTIONS = [500, 1000, 1500, 2500];
const PAGE_SIZE = 20;
const formatPrice = (value: number) => Number.isFinite(value) && value > 0 ? `¥${Math.round(value)}` : '价格待核验';
const isPublicSpec = (key: string, value: unknown) => (
  key !== '_images'
  && typeof value !== 'object'
  && !/公网安备|ICP备案|备案号|网站备案|版权所有|copyright/i.test(key)
);
const touchClientX = (event: unknown) => (
  event as { touches?: Array<{ clientX?: number }> }
).touches?.[0]?.clientX ?? 0;

function ProductModel({ category, name }: { category: string; name: string }) {
  const [angle, setAngle] = useState(-18);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef(0);
  const angleStart = useRef(0);
  const isString = category === 'string';
  return (
    <View className="flex flex-col gap-4">
      <View
        className="flex h-80 items-center justify-center overflow-hidden rounded-xl bg-muted"
        onTouchStart={(event) => { setDragging(true); dragStart.current = touchClientX(event); angleStart.current = angle; }}
        onTouchMove={(event) => setAngle(angleStart.current + (touchClientX(event) - dragStart.current) * 0.7)}
        onTouchEnd={() => setDragging(false)}
        onTouchCancel={() => setDragging(false)}
      >
        <View className="relative flex h-64 w-44 items-center justify-center transition-transform" style={{ transform: `perspective(720px) rotateY(${angle}deg) rotateX(-7deg) scale(${zoom})` }}>
          <View className={`equipment-model-auto-spin${dragging ? ' equipment-model-auto-spin--paused' : ''}`}>
            {isString ? (
              <View className="relative flex size-40 items-center justify-center rounded-full border-[14px] border-primary bg-background shadow-xl">
                <View className="flex size-24 items-center justify-center rounded-full border-4 border-primary/40 bg-muted"><Text className="text-center text-xs font-black">{name.slice(0, 10)}</Text></View>
                <View className="absolute -right-12 top-1/2 h-0.5 w-20 origin-left rotate-12 bg-primary" />
              </View>
            ) : (
              <View className="relative h-64 w-32">
                <View className="absolute left-6 top-0 h-32 w-20 overflow-hidden rounded-[50%] border-4 border-primary bg-background shadow-xl">
                  {Array.from({ length: 8 }, (_, index) => <View key={`h-${index}`} className="absolute left-0 h-px w-full bg-primary/30" style={{ top: `${12 + index * 10}%` }} />)}
                  {Array.from({ length: 6 }, (_, index) => <View key={`v-${index}`} className="absolute top-0 h-full w-px bg-primary/30" style={{ left: `${16 + index * 13}%` }} />)}
                </View>
                <View className="absolute left-[63px] top-[124px] h-24 w-1.5 rounded-full bg-primary" />
                <View className="absolute bottom-0 left-[54px] h-20 w-5 rounded-md bg-foreground" />
                <View className="absolute bottom-1 left-[56px] h-1 w-4 bg-background/30" />
                <View className="absolute bottom-4 left-[56px] h-1 w-4 bg-background/30" />
                <View className="absolute bottom-7 left-[56px] h-1 w-4 bg-background/30" />
              </View>
            )}
          </View>
        </View>
      </View>
      <View className="grid grid-cols-4 gap-2"><Button size="sm" variant="outline" onClick={() => setAngle((value) => value - 30)}><Text>左转</Text></Button><Button size="sm" variant="outline" onClick={() => setAngle((value) => value + 30)}><Text>右转</Text></Button><Button size="sm" variant="outline" onClick={() => setZoom((value) => Math.min(1.5, value + 0.1))}><Text>放大</Text></Button><Button size="sm" variant="outline" onClick={() => setZoom((value) => Math.max(0.7, value - 0.1))}><Text>缩小</Text></Button></View>
      <Text className="text-center text-xs text-muted-foreground">模型会自动慢速旋转；左右拖动查看，按钮控制缩放。结构示意不代替实物尺寸。</Text>
    </View>
  );
}

function ScoreBars({ scoreCard }: { scoreCard: ScoreCard }) {
  return <View className="flex flex-col gap-3">{scoreCard.dimensions.map((dimension) => <View key={dimension.key} className="flex flex-col gap-1"><View className="flex justify-between"><Text className="text-xs text-muted-foreground">{dimension.label}</Text><Text className="text-xs font-black">{dimension.score == null ? '待补' : dimension.score}</Text></View><View className="h-1.5 overflow-hidden rounded-full bg-muted">{dimension.score == null ? null : <View className="h-full rounded-full bg-primary" style={{ width: `${dimension.score * 10}%` }} />}</View><Text className="text-xs leading-4 text-muted-foreground">依据：{dimension.evidence}</Text></View>)}</View>;
}

export default function ShopPage() {
  const [catalog, setCatalog] = useState<Catalog[]>([]);
  const [active, setActive] = useState('racket');
  const [items, setItems] = useState<Product[]>([]);
  const [brand, setBrand] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [playStyle, setPlayStyle] = useState('');
  const [budget, setBudget] = useState(1000);
  const [userLevel, setUserLevel] = useState('新手');
  const [configuration, setConfiguration] = useState<Configuration | null>(null);
  const [scoreCard, setScoreCard] = useState<ScoreCard | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewScore, setReviewScore] = useState('8');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const initial = useRef<{ id: number | null; category: string }>({ id: null, category: 'racket' });

  useLoad((params) => {
    initial.current = { id: params.id ? Number(params.id) : null, category: typeof params.category === 'string' ? params.category : 'racket' };
    setActive(initial.current.category);
  });

  useShareAppMessage(() => ({ title: selected ? `${selected.name}｜客观装备档案` : '羽球装备｜3D 看拍与六维评价', path: selected ? `/pages/shop/index?category=${active}&id=${selected.id}` : '/pages/shop/index' }));

  const loadConfiguration = async (level = userLevel) => {
    try {
      const response = await Network.request({ url: `/api/shop/configuration/${encodeURIComponent(level)}`, method: 'GET' });
      setConfiguration((response as { data: Configuration }).data);
    } catch { setConfiguration(null); }
  };

  const loadItems = async (category: string) => {
    setLoading(true); setError(''); setBrand(''); setVisibleCount(PAGE_SIZE);
    try {
      const response = await Network.request({ url: `/api/shop/${category}`, method: 'GET' });
      const list = (response as { data: Product[] }).data ?? [];
      setItems(list);
      const target = list.find((product) => product.id === initial.current.id);
      if (target) { initial.current.id = null; void openProduct(target, category); }
    } catch { setItems([]); setError('装备数据加载失败'); }
    finally { setLoading(false); }
  };

  useDidShow(() => {
    Network.request({ url: '/api/shop/catalog', method: 'GET' }).then((response) => setCatalog((response as { data: Catalog[] }).data ?? [])).catch(() => setCatalog([]));
    void loadConfiguration();
    void loadItems(initial.current.category || active);
  });

  const changeCategory = (category: string) => { setActive(category); setSelected(null); void loadItems(category); };

  const loadProductEvidence = async (category: string, id: number) => {
    const [scoreResponse, reviewResponse] = await Promise.all([
      Network.request({ url: `/api/shop/${category}/${id}/score-card`, method: 'GET' }),
      Network.request({ url: `/api/shop/${category}/${id}/reviews`, method: 'GET' }),
    ]);
    setScoreCard((scoreResponse as { data: ScoreCard }).data);
    setReviews((reviewResponse as { data: Review[] }).data ?? []);
  };

  const openProduct = async (product: Product, category = active) => {
    setLoading(true); setActive(category);
    try {
      const response = await Network.request({ url: `/api/shop/${category}/${product.id}`, method: 'GET' });
      const detail = (response as { data: Product }).data ?? product;
      setSelected(detail);
      await loadProductEvidence(category, detail.id);
    } catch { setSelected(product); setScoreCard(null); setReviews([]); }
    finally { setLoading(false); }
  };

  const recommend = async () => {
    setActive('racket'); setBrand(''); setSelected(null); setVisibleCount(PAGE_SIZE); setLoading(true);
    try {
      const response = await Network.request({ url: '/api/shop/recommend/rackets', method: 'GET', data: { play_style: playStyle || undefined, budget } });
      setItems((response as { data: Product[] }).data ?? []);
    } catch { setError('暂时无法生成推荐'); }
    finally { setLoading(false); }
  };

  const saveCandidate = () => {
    if (!selected) return;
    const current = Taro.getStorageSync('equipment-candidates') as Array<{ category: string; id: number }> | undefined;
    const next = [...(Array.isArray(current) ? current : []), { category: active, id: selected.id }].filter((item, index, all) => all.findIndex((candidate) => candidate.category === item.category && candidate.id === item.id) === index);
    Taro.setStorageSync('equipment-candidates', next);
    void Taro.showToast({ title: '已加入装备候选', icon: 'success' });
  };

  const submitReview = async () => {
    const score = Number(reviewScore);
    if (!selected || !reviewBody.trim() || !Number.isFinite(score) || score < 1 || score > 10 || reviewSubmitting) return;
    setReviewSubmitting(true);
    try {
      await Network.request({ url: `/api/shop/${active}/${selected.id}/reviews`, method: 'POST', data: { author_name: '羽球用户', score, body: reviewBody.trim() } });
      setReviewBody('');
      await loadProductEvidence(active, selected.id);
      void Taro.showToast({ title: '评价已发布', icon: 'success' });
    } catch { void Taro.showToast({ title: '请填写 1–10 分和真实体验', icon: 'none' }); }
    finally { setReviewSubmitting(false); }
  };

  const brands = [...new Set(items.map((item) => item.brand))].filter(Boolean);
  const shown = brand ? items.filter((item) => item.brand === brand) : items;
  const visibleProducts = shown.slice(0, visibleCount);

  if (selected) {
    let specs: Record<string, unknown> = {};
    try { specs = selected.spec_json ? JSON.parse(selected.spec_json) as Record<string, unknown> : {}; } catch { specs = {}; }
    const images = Array.isArray(specs._images) ? specs._images.filter((item): item is string => typeof item === 'string').slice(0, 1) : [];
    const specEntries = Object.entries(specs).filter(([key, value]) => isPublicSpec(key, value)).slice(0, 10);
    const modelAvailable = active === 'racket' || active === 'string';
    const numericReviewScore = Number(reviewScore);
    const canSubmitReview = reviewBody.trim().length > 0 && Number.isFinite(numericReviewScore) && numericReviewScore >= 1 && numericReviewScore <= 10;
    return (
      <View className="dark sport-page min-h-screen bg-background pb-24 text-foreground">
        <View className="px-4 pt-4"><Button variant="ghost" size="sm" onClick={() => setSelected(null)}><Text>← 返回装备列表</Text></Button></View>
        {images[0] ? <Image src={images[0]} mode="aspectFit" className="mt-2 h-64 w-full bg-white" /> : <View className="mx-4 mt-3 flex h-48 items-center justify-center rounded-xl bg-muted"><Text className="text-6xl">🏸</Text></View>}
        <View className="flex flex-col gap-4 px-4 pt-4">
          <Card><CardHeader><View className="flex items-start justify-between gap-3"><View className="flex-1"><Badge variant="secondary">{selected.brand}</Badge><CardTitle className="mt-2 text-lg font-black leading-6">{selected.name}</CardTitle><CardDescription>{selected.play_style || selected.level || '专业羽球装备'} · 价格仅作档位参考</CardDescription></View><Text className="text-xl font-black text-primary">{formatPrice(selected.price)}</Text></View></CardHeader>{modelAvailable ? <CardFooter className="justify-end"><Button size="sm" onClick={() => setModelOpen(true)}><Text>打开 3D 模型</Text></Button></CardFooter> : null}</Card>
          {scoreCard ? <Card><CardHeader><View className="flex items-start justify-between gap-3"><View><CardTitle className="font-black">六维参数画像</CardTitle><CardDescription>{scoreCard.method}</CardDescription></View><Badge>{scoreCard.overall == null ? '证据不足' : `${scoreCard.overall} / 10`}</Badge></View></CardHeader><CardContent><ScoreBars scoreCard={scoreCard} /></CardContent><CardFooter className="justify-between"><Text className="text-xs text-muted-foreground">有依据维度 {scoreCard.evidenceCoverage}/6</Text><Text className="text-xs text-muted-foreground">球友评价 {scoreCard.reviewCount}</Text></CardFooter></Card> : null}
          <Card><CardHeader><CardTitle className="font-black">装备参数</CardTitle><CardDescription>来自品牌公开资料；无法核验的字段不补写。</CardDescription></CardHeader><CardContent className="flex flex-col gap-2">{specEntries.map(([key, value]) => <View key={key} className="flex justify-between gap-3 rounded-lg bg-muted px-3 py-2"><Text className="text-sm text-muted-foreground">{key}</Text><Text className="max-w-[65%] text-right text-sm">{String(value).replace(/&nbsp;/g, ' ')}</Text></View>)}{!specEntries.length ? <Text className="text-sm text-muted-foreground">暂无更多可核验参数</Text> : null}</CardContent></Card>
          <Card><CardHeader><CardTitle className="font-black">球友评价</CardTitle><CardDescription>只写实际体验，避免把价格、赞助或品牌声量当性能。</CardDescription></CardHeader><CardContent className="flex flex-col gap-3"><FieldGroup className="gap-3"><Field><FieldLabel><Text>评分（1–10）</Text></FieldLabel><Input type="number" value={reviewScore} onInput={(event) => setReviewScore(event.detail.value)} disabled={reviewSubmitting} /></Field><Field><FieldLabel><Text>真实体验</Text></FieldLabel><Textarea value={reviewBody} onInput={(event) => setReviewBody(event.detail.value)} placeholder="说明使用时长、搭配和感受" disabled={reviewSubmitting} /><FieldDescription><Text>评价将参与站内统计，但不会覆盖品牌公开参数。</Text></FieldDescription></Field></FieldGroup><Button disabled={!canSubmitReview || reviewSubmitting} onClick={() => void submitReview()}><Text>{reviewSubmitting ? '发布中…' : '发布评价'}</Text></Button>{reviews.map((review) => <View key={review.id} className="rounded-lg bg-muted p-3"><View className="flex justify-between"><Text className="text-xs font-bold">{review.author_name}</Text><Badge variant="outline">{review.score} 分</Badge></View><Text className="mt-1 block text-sm text-muted-foreground">{review.body}</Text></View>)}{!reviews.length ? <Text className="py-3 text-center text-xs text-muted-foreground">暂无球友评价</Text> : null}</CardContent></Card>
          <Button variant="outline" onClick={() => void Taro.navigateTo({ url: '/pages/community/index?section=%E8%A3%85%E5%A4%87%E8%AF%84%E4%BB%B7' })}><Text>进入论坛装备板块</Text></Button>
        </View>
        <View className="fixed inset-x-0 bottom-0 grid grid-cols-2 gap-2 border-t border-border bg-background p-4"><Button variant="outline" onClick={() => void Taro.showShareMenu({ withShareTicket: true })}><Text>分享档案</Text></Button><Button onClick={saveCandidate}><Text>加入装备候选</Text></Button></View>
        <Dialog open={modelOpen} onOpenChange={setModelOpen}><DialogContent className="mx-4"><DialogHeader><DialogTitle><Text>{selected.name} · 3D 结构模型</Text></DialogTitle><DialogDescription><Text>可旋转、缩放和拖动查看；暂无商品购买链接。</Text></DialogDescription></DialogHeader><ProductModel category={active} name={selected.name} /><DialogFooter><Button variant="outline" onClick={() => setModelOpen(false)}><Text>关闭</Text></Button></DialogFooter></DialogContent></Dialog>
      </View>
    );
  }

  return (
    <View className="dark sport-page min-h-screen bg-background px-4 py-4 text-foreground">
      <View><Text className="block text-xl font-black">装备实验室</Text><Text className="mt-0.5 block text-xs text-muted-foreground">3D 看结构、参数画像看差异，不挂商品链接</Text></View>
      <Card className="mt-4"><CardHeader><CardTitle className="font-black">按水平配一套</CardTitle><CardDescription>球拍、球线和球鞋一起考虑，比单看一件装备更实用。</CardDescription></CardHeader><CardContent><ToggleGroup value={userLevel} onValueChange={(value) => { if (value) { setUserLevel(value as string); void loadConfiguration(value as string); } }} variant="outline" spacing={2} className="grid w-full grid-cols-3">{['新手', '进阶', '高手'].map((item) => <ToggleGroupItem key={item} value={item}><Text>{item}</Text></ToggleGroupItem>)}</ToggleGroup>{configuration ? <View className="mt-4 flex flex-col gap-2"><Text className="text-sm font-bold">建议磅数 {configuration.tension}</Text><Text className="text-xs leading-5 text-muted-foreground">{configuration.reason}</Text><View className="grid grid-cols-3 gap-2">{[['球拍', configuration.racket], ['球线', configuration.string], ['球鞋', configuration.shoe]].map(([label, product]) => <View key={String(label)} className="rounded-lg bg-muted p-2"><Text className="block text-xs text-muted-foreground">{String(label)}</Text><Text className="mt-1 line-clamp-2 text-xs font-bold">{(product as Product | undefined)?.name || '待补数据'}</Text></View>)}</View></View> : null}</CardContent></Card>
      <Card className="mt-4"><CardHeader><CardTitle className="font-black">智能选拍</CardTitle><CardDescription>选择打法和最高预算，生成条件候选清单。</CardDescription></CardHeader><CardContent className="flex flex-col gap-3"><ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!playStyle ? 'default' : 'secondary'} onClick={() => setPlayStyle('')}>不限打法</Badge>{STYLE_OPTIONS.map((style) => <Badge key={style} variant={playStyle === style ? 'default' : 'secondary'} onClick={() => setPlayStyle(style)}>{style}</Badge>)}</View></ScrollView><ScrollView scrollX enhanced showScrollbar={false} className="whitespace-nowrap"><View className="flex gap-2 pb-1">{BUDGET_OPTIONS.map((value) => <Badge key={value} variant={budget === value ? 'default' : 'secondary'} onClick={() => setBudget(value)}>¥{value} 内</Badge>)}</View></ScrollView><Button onClick={() => void recommend()}><Text>生成推荐清单</Text></Button></CardContent></Card>
      <ScrollView scrollX enhanced showScrollbar={false} className="mt-4 whitespace-nowrap"><View className="flex gap-2 pb-1">{catalog.map((categoryItem) => <Badge key={categoryItem.key} variant={active === categoryItem.key ? 'default' : 'secondary'} onClick={() => changeCategory(categoryItem.key)}>{categoryItem.label} {categoryItem.count}</Badge>)}</View></ScrollView>
      {brands.length ? <ScrollView scrollX enhanced showScrollbar={false} className="mt-3 whitespace-nowrap"><View className="flex gap-2 pb-1"><Badge variant={!brand ? 'default' : 'secondary'} onClick={() => { setBrand(''); setVisibleCount(PAGE_SIZE); }}>全部品牌</Badge>{brands.map((brandItem) => <Badge key={brandItem} variant={brand === brandItem ? 'default' : 'secondary'} onClick={() => { setBrand(brandItem); setVisibleCount(PAGE_SIZE); }}>{brandItem}</Badge>)}</View></ScrollView> : null}
      <View className="mt-4 grid grid-cols-2 gap-3">{visibleProducts.map((product) => <Card key={product.id} size="sm" onClick={() => void openProduct(product)} hoverClass="scale-[0.98] opacity-90"><CardHeader>{product.image_url ? <Image src={product.image_url} mode="aspectFit" className="h-28 w-full rounded-xl bg-white" /> : <View className="flex h-28 items-center justify-center rounded-xl bg-muted"><Text className="text-4xl">🏸</Text></View>}<CardTitle className="mt-2 line-clamp-2 font-bold leading-5">{product.name}</CardTitle><CardDescription className="truncate text-xs">{product.brand}{product.play_style ? ` · ${product.play_style}` : ''}</CardDescription></CardHeader><CardFooter className="justify-between"><Text className="text-base font-black text-primary">{formatPrice(product.price)}</Text><Badge variant="outline">{active === 'racket' || active === 'string' ? '3D / 参数' : '参数画像'}</Badge></CardFooter></Card>)}</View>
      {!loading && visibleProducts.length ? <View className="mt-4 flex flex-col items-center gap-2"><Text className="text-xs text-muted-foreground">已显示 {visibleProducts.length} / {shown.length}</Text>{visibleProducts.length < shown.length ? <Button variant="outline" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}><Text>加载更多装备</Text></Button> : null}</View> : null}
      {loading ? <View className="mt-4 grid grid-cols-2 gap-3"><Skeleton className="h-48 w-full" /><Skeleton className="h-48 w-full" /></View> : null}
      {!loading && error ? <Card className="mt-4"><CardHeader><CardTitle>装备加载失败</CardTitle><CardDescription>{error}</CardDescription><Button className="mt-2" onClick={() => void loadItems(active)}><Text>重新加载</Text></Button></CardHeader></Card> : null}
      {!loading && !shown.length ? <Empty className="mt-4"><EmptyHeader><EmptyMedia variant="icon"><Text>🎒</Text></EmptyMedia><EmptyTitle><Text>暂无匹配装备</Text></EmptyTitle><EmptyDescription><Text>调整品牌、打法或预算后再试。</Text></EmptyDescription></EmptyHeader></Empty> : null}
    </View>
  );
}
