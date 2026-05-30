import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function RainGuideCard() {
  return (
    <section>
      <CardHead
        title="这周末 · 雨天也能打"
        subtitle="结合天气和你的习惯安排好了"
      />

      <GlassPanel>
        <div className="grid grid-cols-4 gap-1">
          {[
            ["天气", "阴雨"],
            ["你常打", "周日早"],
            ["推荐", "室内馆"],
            ["搭子", "2 人有空"],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="text-[9px] text-[var(--txt-faint)]">{label}</div>
              <div className="mt-0.5 text-[12px] font-extrabold">{value}</div>
            </div>
          ))}
        </div>
        <div className="my-2 h-px bg-[var(--line)]" />
        <p className="text-[11.5px] leading-relaxed text-[var(--txt-dim)]">
          <b className="font-bold text-[var(--txt)]">✦ 下雨别躺平。</b>
          你周日早上常打，已帮你锁好恒温馆 + 喊上常一起的搭子，直接确认就行。
        </p>
      </GlassPanel>

      <GlassPanel>
        <div className="mb-1 text-[9px] text-[var(--txt-faint)]">
          球友 & 教学博主
        </div>

        {/* Blogger 1 */}
        <div className="flex items-start gap-2 border-b border-[var(--line)] py-2">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🏸
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold leading-snug truncate">
              雨天专练步法，进步最快！
            </div>
            <div className="mt-0.5 text-[10.5px] leading-relaxed text-[var(--txt-dim)]">
              <span className="text-[var(--txt-faint)]">@球痴老周</span>{" "}
              没场也能练：米字步 + 启动小跳
            </div>
          </div>
        </div>

        {/* Blogger 2 */}
        <div className="flex items-start gap-2 py-2">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            ☕
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold leading-snug truncate">
              打完球这家面馆超解乏
            </div>
            <div className="mt-0.5 text-[10.5px] leading-relaxed text-[var(--txt-dim)]">
              <span className="text-[var(--txt-faint)]">@同城吃货</span>{" "}
              离恒温馆 200m，打完直接续命一碗
            </div>
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
