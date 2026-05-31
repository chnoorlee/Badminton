"use client";

import { useState } from "react";
import { ChevronDown, ShoppingCart, Play, ChevronRight } from "lucide-react";
import { CardHead } from "@/components/ui/glass-panel";

/* ── Mock data ── */

const MAIN_RACKET = {
  name: "YONEX 天斧 100ZZ",
  price: "¥1,899",
  badge: "推荐 26–28 磅",
  reasons: ["杀球更脆，中杆硬弹反馈快", "控球容错高，进攻转防稳", "头重感强，后场下压轻松"],
  specs: {
    重量: "4U（80g）", 中杆: "硬", 平衡点: "310mm", 握把: "G5", 材质: "碳素+镍钛纤维", 产地: "日本",
  },
};

const REVIEW = {
  reviewer: "@小明打后场",
  stars: 5,
  quote: "杀球比88S 脆，控球没想象中难，第三局手感还在。",
};

const ALTERNATIVES = [
  { name: "威克多 龙牙之刃", price: "¥1,480" },
  { name: "李宁 风刃900", price: "¥1,650" },
];

/* ── Compact panel (tighter than GlassPanel) ── */

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[14px] border border-[var(--line)] px-2.5 py-2 overflow-hidden bg-[var(--glass)] backdrop-blur-[18px] shadow-[0_8px_30px_rgba(0,0,0,.3)_inset,0_1px_0_rgba(255,255,255,.06)_inset] glass-border-top animate-fade-in-up ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

/* ── Main card ── */

export function ShoppingCard() {
  const [showSpecs, setShowSpecs] = useState(false);

  return (
    <section className="h-full flex flex-col overflow-y-auto hide-scrollbar pb-2 [overscroll-behavior:contain] gap-1.5">
      <CardHead title="装备推荐" subtitle="根据你的打法，AI 帮你挑好物" />

      {/* ── 主推球拍 ── */}
      <Panel className="stagger-1">
        <span className="text-[11px] font-extrabold tracking-wide text-[var(--txt)] drop-shadow-[0_0_10px_rgba(34,224,161,.2)] block">
          你常打后场进攻，这支更趁手
        </span>

        <div className="mt-1.5 flex gap-2 items-center">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🏸
            <div className="absolute inset-0 opacity-30" style={{ background: "linear-gradient(135deg, transparent 40%, rgba(34,224,161,0.3))" }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold text-[var(--txt)] leading-tight">{MAIN_RACKET.name}</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[12px] font-extrabold text-[var(--accent)] text-glow-accent leading-none">{MAIN_RACKET.price}</span>
              <span className="rounded-[3px] bg-white/8 px-1 py-px text-[7.5px] font-medium text-[var(--txt-faint)]">{MAIN_RACKET.badge}</span>
              <button className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-white/10 transition-colors active:scale-95">
                <ShoppingCart size={10} className="text-[var(--txt-dim)]" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-1.5 space-y-0.5">
          {MAIN_RACKET.reasons.map((r, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <span className="mt-[4px] h-[4px] w-[4px] shrink-0 rounded-full bg-[var(--accent)]" />
              <span className="text-[9.5px] text-[var(--txt-dim)] leading-snug">{r}</span>
            </div>
          ))}
        </div>

        <button
          onClick={() => setShowSpecs(!showSpecs)}
          className="mt-1.5 flex items-center gap-0.5 text-[8.5px] text-[var(--txt-faint)]"
        >
          <ChevronDown size={9} className={`transition-transform duration-200 ${showSpecs ? "rotate-180" : ""}`} />
          {showSpecs ? "收起参数" : "看参数"}
        </button>
        {showSpecs && (
          <div className="mt-1 rounded-[8px] bg-[var(--glass-inner)] px-2 py-1.5 grid grid-cols-2 gap-x-3 gap-y-0.5">
            {Object.entries(MAIN_RACKET.specs).map(([k, v]) => (
              <div key={k} className="flex justify-between text-[8.5px]">
                <span className="text-[var(--txt-faint)]">{k}</span>
                <span className="text-[var(--txt-dim)] font-medium">{v}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* ── 真实评价 + 备选 + 交易 ── */}
      <Panel className="stagger-2">
        <span className="rounded-[3px] bg-white/10 px-1.5 py-[1.5px] text-[7.5px] font-bold text-[var(--txt)] inline-block mb-1">
          真实评价
        </span>

        <div className="relative rounded-[10px] overflow-hidden" style={{ aspectRatio: "2.5/1" }}>
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, #1a4731, #0d2818 50%, #070e0a)" }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: "rgba(255,255,255,0.15)" }}>
              <Play size={12} fill="white" color="white" className="ml-px" />
            </div>
          </div>
        </div>

        <div className="mt-1 flex items-center gap-1.5">
          <span className="text-[9px] font-semibold text-[var(--txt)]">{REVIEW.reviewer}</span>
          <span className="text-[9px] text-[var(--gold)] leading-none">{"★".repeat(REVIEW.stars)}</span>
        </div>
        <p className="text-[9.5px] leading-snug text-[var(--txt-dim)]">{REVIEW.quote}</p>

        <div className="my-1.5 border-t border-white/[0.06]" />

        <div className="flex gap-1.5">
          {ALTERNATIVES.map((alt) => (
            <div key={alt.name} className="flex-1 flex items-center gap-1.5 rounded-[8px] bg-[var(--glass-inner)] px-1.5 py-1">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-xs" style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}>🏸</div>
              <div className="min-w-0">
                <div className="text-[9px] font-bold text-[var(--txt)] truncate leading-tight">{alt.name}</div>
                <div className="text-[8.5px] font-bold text-[var(--accent)] leading-none">{alt.price}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-1.5 mt-1.5">
          <button className="flex-1 h-[26px] rounded-[8px] text-[9.5px] font-semibold text-[#06241a] flex items-center justify-center gap-1" style={{ background: "var(--accent)" }}>
            <ShoppingCart size={10} />
            加入购物车
          </button>
          <button className="flex-1 h-[26px] rounded-[8px] border border-[var(--line)] bg-white/5 text-[9.5px] font-medium text-[var(--txt-dim)]">
            看详情
          </button>
        </div>

        <div className="mt-1.5 flex items-center gap-0.5">
          <span className="text-[8px] text-[var(--txt-faint)]">你这副线已经打了 3 个月，该换啦</span>
          <ChevronRight size={8} className="text-[var(--txt-faint)] shrink-0" />
        </div>
      </Panel>
    </section>
  );
}
