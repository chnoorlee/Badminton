
/**
 * 装备选购页 —— 品类 Tab + 品牌筛选
 */
import { View, Text } from '@tarojs/components';
import { useDidShow } from '@tarojs/taro';
import { useCallback, useState } from 'react';
import { Network } from '@/network';

interface Catalog { key: string; label: string; count: number }
interface Product { id: number; name: string; brand: string; price: number | null; play_style?: string; weight_class?: string; }

export default function ShopPage() {
  const [cats, setCats] = useState<Catalog[]>([]);
  const [active, setActive] = useState('racket');
  const [items, setItems] = useState<Product[]>([]);
  const [brand, setBrand] = useState('');

  useDidShow(() => {
    Network.request({ url: '/api/shop/catalog', method: 'GET' })
      .then((res) => setCats((res as { data: Catalog[] }).data ?? [])).catch(() => {});
  });

  const load = useCallback(async (key: string) => {
    setBrand('');
    try {
      const res = await Network.request({ url: `/api/shop/${key}`, method: 'GET' });
      setItems((res as { data: Product[] }).data ?? []);
    } catch { setItems([]); }
  }, []);

  useDidShow(() => { void load(active); });

  const brands = [...new Set(items.map((i) => i.brand))].filter(Boolean);
  const shown = brand ? items.filter((i) => i.brand === brand) : items;

  return (
    <View className="min-h-screen bg-[#0e0e10] px-4 py-4">
      <Text className="block text-xl font-extrabold italic text-white">🛒 装备选购</Text>
      <View className="mt-3 flex flex-wrap gap-1.5">
        {cats.map((c) => (
          <Text key={c.key} onClick={() => { setActive(c.key); void load(c.key); }}
            className={`rounded-full px-3 py-1 text-xs font-bold ${active === c.key ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>
            {c.label}({c.count})
          </Text>
        ))}
      </View>
      {brands.length > 0 && (
        <View className="mt-2 flex flex-wrap gap-1.5">
          <Text onClick={() => setBrand('')} className={`rounded-full px-2 py-0.5 text-xs ${!brand ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>全部</Text>
          {brands.map((b) => (
            <Text key={b} onClick={() => setBrand(b)} className={`rounded-full px-2 py-0.5 text-xs ${brand === b ? 'bg-[#FF2D2D] text-white' : 'bg-white/10 text-white/60'}`}>{b}</Text>
          ))}
        </View>
      )}
      <View className="mt-4 space-y-2">
        {shown.map((p) => (
          <View key={p.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-3">
            <View>
              <Text className="block text-sm font-bold text-white">{p.name}</Text>
              <Text className="block text-xs text-white/50">{p.brand}{p.play_style ? ` · ${p.play_style}` : ''}{p.weight_class ? ` · ${p.weight_class}` : ''}</Text>
            </View>
            {p.price && p.price > 0 ? (
              <Text className="text-lg font-black text-[#FF2D2D]">¥{p.price}</Text>
            ) : (
              <Text className="text-sm text-white/40">官网询价</Text>
            )}
          </View>
        ))}
        {!shown.length && <Text className="block py-10 text-center text-sm text-white/40">暂无商品</Text>}
      </View>
    </View>
  );
}
