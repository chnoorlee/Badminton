"use client";

/**
 * 选购浏览页(小程序内「详情」形态)。
 * 8 细分品类 tab + 品牌筛选 + 真实商品图墙(图片走本地 /shop/*)。
 * 数据来自服务端 /shop/*(YONEX/VICTOR/KUMPOO/李宁 官网爬取)。
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { shopApi, type Catalog, type Product } from "./api";
import { openDouyinShop } from "./douyin-shop";

export default function ShopPage() {
  const [cats, setCats] = useState<Catalog[]>([]);
  const [active, setActive] = useState<string>("racket");
  const [items, setItems] = useState<Product[]>([]);
  const [brand, setBrand] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    shopApi.catalog().then(setCats).catch(() => {});
  }, []);

  const load = useCallback(async (key: string) => {
    setLoading(true);
    setBrand("");
    try {
      setItems(await shopApi.items(key));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(active);
  }, [active, load]);

  const brands = useMemo(
    () => Array.from(new Set(items.map((i) => i.brand))).filter(Boolean),
    [items],
  );
  const shown = brand ? items.filter((i) => i.brand === brand) : items;

  return (
    <div className="min-h-screen bg-[#0e0e10] text-white" data-theme="dark">
      {/* 顶栏 */}
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#0e0e10]/95 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-sm text-white/60 hover:text-white">← 返回</Link>
            <h1 className="text-xl font-extrabold italic">
              装备<span className="text-[#ff2d2d]">选购</span>
            </h1>
          </div>
          {/* 品类 tab */}
          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
            {cats.map((c) => (
              <button
                key={c.key}
                onClick={() => setActive(c.key)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition ${
                  active === c.key ? "bg-[#ff2d2d] text-white" : "bg-white/10 text-white/70"
                }`}
              >
                {c.cn} {c.count}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4">
        {/* 品牌筛选 */}
        {brands.length > 1 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            <Chip on={!brand} onClick={() => setBrand("")}>全部</Chip>
            {brands.map((b) => (
              <Chip key={b} on={brand === b} onClick={() => setBrand(b)}>{b}</Chip>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-white/40">加载中…</div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
        {!loading && shown.length === 0 && (
          <div className="py-16 text-center text-sm text-white/40">该品类暂无数据</div>
        )}
      </main>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-bold ${
        on ? "border-[#ff2d2d] bg-[#ff2d2d]/15 text-white" : "border-white/20 text-white/60"
      }`}
    >
      {children}
    </button>
  );
}

function ProductCard({ p }: { p: Product }) {
  const chips = [p.play_style, p.weight_class,
    p.tension_low ? `磅数 ${p.tension_low}-${p.tension_high}` : ""].filter(Boolean) as string[];
  return (
    <a
      href={p.source_url}
      target="_blank"
      rel="noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-[#ff2d2d]/50"
    >
      <div className="relative aspect-square overflow-hidden bg-white">
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt={p.name}
            className="h-full w-full object-contain transition group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-white/20">无图</div>
        )}
        <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold">
          {p.brand}
        </span>
        {p.series && (
          <span className="absolute right-1.5 top-1.5 rounded bg-[#ff2d2d] px-1.5 py-0.5 text-[10px] font-bold">
            {p.series}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <div className="line-clamp-2 text-xs font-semibold leading-snug text-white/90">{p.name}</div>
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {chips.map((c) => (
              <span key={c} className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/60">{c}</span>
            ))}
          </div>
        )}
        <div className="mt-auto flex items-baseline gap-1.5 pt-1">
          {p.price > 0 ? (
            <span className="text-base font-black italic text-[#ff2d2d]">¥{p.price}</span>
          ) : (
            <span className="text-xs text-white/40">官网询价</span>
          )}
          {p.orig_price && p.orig_price > p.price && (
            <span className="text-[10px] text-white/30 line-through">¥{p.orig_price}</span>
          )}
        </div>
        {/* 抖音小店跳转:每商品一条(douyin_url),阻止冒泡以免触发外层来源页链接 */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openDouyinShop(p);
          }}
          className="mt-1.5 flex h-8 items-center justify-center gap-1 rounded-lg bg-[#fe2c55] text-[11px] font-extrabold text-white transition hover:brightness-110"
        >
          抖音小店购买 ↗
        </button>
      </div>
    </a>
  );
}
