import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function ShoppingCard() {
  return (
    <section className="h-full overflow-y-auto hide-scrollbar pb-4 [overscroll-behavior:contain]">
      <CardHead
        title="装备 · 懂你所需"
        subtitle="AI 根据你的打法精选好物"
      />

      {/* Featured product */}
      <GlassPanel className="stagger-1">
        <div className="flex gap-2.5">
          <div
            className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-xl text-2xl relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #2a8f63, #134d34)",
            }}
          >
            🏸
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  "linear-gradient(135deg, transparent 40%, rgba(34,224,161,0.3))",
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-bold leading-snug">
              YONEX 天斧100ZZ
            </div>
            <div className="mt-0.5 text-[14px] font-extrabold text-[var(--accent)] text-glow-accent">
              ¥1,899
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {["杀球利器", "进攻首选", "石宇奇同款"].map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="rounded-[5px] bg-white/8 px-[5px] py-[1px] text-[9px] text-[var(--txt-dim)] border-none h-auto"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <AiQuote>
          你偏进攻双打，这支拍中杆硬、头重感强，杀球穿透力明显提升。
        </AiQuote>
      </GlassPanel>

      {/* Secondary products */}
      <GlassPanel className="stagger-3">
        <div className="flex items-center gap-2.5 pb-2">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm relative overflow-hidden"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            👟
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold truncate">
              Victor A970ACE 羽毛球鞋
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px] font-bold text-[var(--accent)]">¥899</span>
              <span className="text-[10px] text-[var(--gold)]">★★★★★</span>
            </div>
          </div>
        </div>
        <Separator className="bg-[var(--line)]" />
        <div className="flex items-center gap-2.5 pt-2">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🎯
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold truncate">
              RSL 7号球 · 训练耐打
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px] font-bold text-[var(--accent)]">¥85/筒</span>
              <span className="text-[10px] text-[var(--gold)]">★★★★</span>
            </div>
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
