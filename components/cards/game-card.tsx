import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function GameCard() {
  return (
    <section>
      <CardHead title="羽毛球 · 今晚能打" subtitle="就在你常去的时段" />

      <GlassPanel>
        <div className="flex items-center justify-between">
          <span className="text-base font-bold">全民健身中心 · 3号场</span>
          <span className="text-xs tracking-wider text-[var(--gold)]">
            ★★★★★
          </span>
        </div>
        <div className="mt-2 flex items-center gap-0 text-[12.5px] text-[var(--txt-dim)]">
          <span className="pr-3">
            距你 <b className="font-bold text-[var(--accent)]">1.2km</b>
          </span>
          <span className="relative px-3 before:absolute before:left-0 before:top-1/2 before:h-[11px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            19:00–21:00 空场
          </span>
          <span className="relative px-3 before:absolute before:left-0 before:top-1/2 before:h-[11px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            <b className="font-bold text-[var(--accent)]">3</b> 人在约
          </span>
        </div>
        <AiQuote>
          灯光新、地胶弹，水平偏中高 —— 跟你上次打的强度刚好对得上。
        </AiQuote>
      </GlassPanel>

      <GlassPanel>
        <div className="flex items-center justify-between">
          <span className="text-base font-bold">羽顺羽毛球馆</span>
          <span className="text-xs tracking-wider text-[var(--gold)]">
            ★★★★
          </span>
        </div>
        <div className="mt-2 flex items-center gap-0 text-[12.5px] text-[var(--txt-dim)]">
          <span className="pr-3">
            距你 <b className="font-bold text-[var(--accent)]">2.8km</b>
          </span>
          <span className="relative px-3 before:absolute before:left-0 before:top-1/2 before:h-[11px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            20:00–22:00 空场
          </span>
          <span className="relative px-3 before:absolute before:left-0 before:top-1/2 before:h-[11px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            缺 <b className="font-bold text-[var(--accent)]">1</b> 人双打
          </span>
        </div>
        <AiQuote>
          你来过 2 次，老板记得你爱守后场，这局缺个网前手。
        </AiQuote>
        <div className="mt-3">
          <div className="mb-1.5 flex justify-between text-xs text-[var(--txt-dim)]">
            <span>搭子水平匹配度</span>
            <span>92%</span>
          </div>
          <div className="h-[7px] overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full"
              style={{
                width: "92%",
                background: "linear-gradient(90deg, var(--accent), #7af7c8)",
              }}
            />
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
