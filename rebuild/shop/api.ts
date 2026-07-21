/** 选购(装备)API 客户端。服务端 FastAPI 默认 http://localhost:8077。 */
const API_BASE = process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

export interface Catalog {
  key: string;
  cn: string;
  count: number;
}

export interface Product {
  id: number;
  category?: string;
  brand: string;
  series: string;
  name: string;
  price: number;
  orig_price: number | null;
  image_url: string;
  source_url: string;
  douyin_url?: string | null; // 抖音 App 内店铺/商品跳转链接(每商品一条,预留)
  spec_json: string;
  // 球拍专属(可空)
  play_style?: string;
  weight_class?: string;
  tension_low?: number | null;
  tension_high?: number | null;
  flex?: string;
  balance?: string;
  material?: string;
}

async function j<T>(path: string): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export const shopApi = {
  catalog: () => j<Catalog[]>("/shop/catalog"),
  items: (key: string, brand?: string) =>
    j<Product[]>(`/shop/${key}${brand ? `?brand=${encodeURIComponent(brand)}` : ""}`),
};
