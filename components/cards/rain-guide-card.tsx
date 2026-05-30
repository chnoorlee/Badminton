import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function RainGuideCard() {
  return (
    <section>
      <CardHead
        title="这周末 · 雨天也能打"
        subtitle="结合天气和你的习惯安排好了"
      />

      <GlassPanel>
        <div className="flex">
          {[
            ["天气", "阴雨"],
            ["你常打", "周日早"],
            ["推荐", "室内馆"],
            ["搭子", "2 人有空"],
          ].map(([label, value]) => (
            <div key={label} className="flex-1 pr-2">
              <div className="text-[11px] text-[var(--txt-faint)]">{label}</div>
              <div className="mt-1 text-[15px] font-extrabold">{value}</div>
            </div>
          ))}
        </div>
        <div className="my-3.5 h-px bg-[var(--line)]" />
        <p className="text-[13.5px] leading-relaxed text-[var(--txt-dim)]">
          <b className="font-bold text-[var(--txt)]">✦ 下雨别躺平。</b>
          你周日早上常打，已帮你锁好恒温馆 + 喊上常一起的搭子，直接确认就行。
        </p>
      </GlassPanel>

      <GlassPanel className="px-4 py-3.5">
        <div className="mb-1 text-xs text-[var(--txt-faint)]">
          球友 & 教学博主
        </div>

        {/* Blogger 1 */}
        <div className="flex items-start gap-3 border-b border-[var(--line)] py-3">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] text-[22px]"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🏸
          </div>
          <div>
            <div className="text-sm font-bold leading-snug">
              雨天专练步法，进步最快！
            </div>
            <div className="mt-1.5 text-xs leading-relaxed text-[var(--txt-dim)]">
              <span className="text-[var(--txt-faint)]">@球痴老周</span>{" "}
              没场也能练：米字步 + 启动小跳，在家就行
            </div>
          </div>
        </div>

        {/* Blogger 2 */}
        <div className="flex items-start gap-3 py-3">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] text-[22px]"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            ☕
          </div>
          <div>
            <div className="text-sm font-bold leading-snug">
              打完球这家面馆超解乏
            </div>
            <div className="mt-1.5 text-xs leading-relaxed text-[var(--txt-dim)]">
              <span className="text-[var(--txt-faint)]">@同城吃货</span>{" "}
              离恒温馆 200m，打完直接续命一碗
            </div>
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
