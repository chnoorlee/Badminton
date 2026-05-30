import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function VenueCard() {
  return (
    <section className="h-full overflow-y-auto hide-scrollbar pb-4 [overscroll-behavior:contain]">
      <CardHead
        title="场馆 · 一键预订"
        subtitle="离你最近的空场"
      />

      {/* Venue 1 - featured */}
      <GlassPanel className="stagger-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-bold truncate">
            全民健身中心 · 3号场
          </span>
          <span className="shrink-0 text-[10px] tracking-wider text-[var(--gold)]">
            ★★★★★
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-[var(--txt-dim)]">
          <span>距你 <b className="font-bold text-[var(--accent)]">1.2km</b></span>
          <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[9px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            今晚 19:00–21:00
          </span>
          <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[9px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            <b className="font-bold text-[var(--accent)]">¥60</b>/h
          </span>
        </div>
        <AiQuote>灯光新、地胶弹，你上周来过，很合适。</AiQuote>
        <Button
          className="mt-1.5 w-full h-[32px] rounded-[10px] border-none text-[11.5px] font-semibold text-[#06241a]"
          style={{
            background: "linear-gradient(135deg, var(--accent), #1ab882)",
            boxShadow: "0 0 16px var(--accent-glow)",
          }}
        >
          立即预订
        </Button>
      </GlassPanel>

      {/* Venue 2 & 3 - compact */}
      <GlassPanel className="stagger-3">
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold truncate">羽顺羽毛球馆</div>
            <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
              <b className="font-bold text-[var(--accent)]">2.8km</b> · 明早 10:00–12:00 · <b className="font-bold text-[var(--accent)]">¥45</b>/h · ★★★★
            </div>
          </div>
          <Button
            size="xs"
            className="shrink-0 h-[28px] rounded-[8px] border-none px-3 text-[10px] font-semibold text-[#06241a]"
            style={{
              background: "linear-gradient(135deg, var(--accent), #1ab882)",
              boxShadow: "0 0 10px var(--accent-glow)",
            }}
          >
            预订
          </Button>
        </div>
        <Separator className="bg-[var(--line)]" />
        <div className="flex items-center justify-between gap-2 pt-2">
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold truncate">飞扬运动中心</div>
            <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
              <b className="font-bold text-[var(--accent)]">4.5km</b> · 今晚 20:00–22:00 · <b className="font-bold text-[var(--accent)]">¥55</b>/h · ★★★★
            </div>
          </div>
          <Button
            size="xs"
            className="shrink-0 h-[28px] rounded-[8px] border-none px-3 text-[10px] font-semibold text-[#06241a]"
            style={{
              background: "linear-gradient(135deg, var(--accent), #1ab882)",
              boxShadow: "0 0 10px var(--accent-glow)",
            }}
          >
            预订
          </Button>
        </div>
      </GlassPanel>
    </section>
  );
}
