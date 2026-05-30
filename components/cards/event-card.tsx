import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function EventCard() {
  return (
    <section>
      <CardHead
        title="会遇见的赛事"
        subtitle="有你能打的，也有你想看的"
      />

      <GlassPanel>
        {/* Event 1 */}
        <div className="flex gap-3 py-3 border-b border-[var(--line)]">
          <div
            className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[10px] text-3xl"
            style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}
          >
            🏆
          </div>
          <div className="flex-1">
            <div className="text-[14.5px] font-bold leading-snug">
              2026 城市业余羽毛球联赛
              <span className="ml-1.5 inline-block rounded-[5px] bg-[var(--pink)] px-1.5 py-[1px] text-[10px] text-white">
                报名中
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--txt-dim)]">
              <span>⏰</span> 5 月–7 月 · 每周末
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--txt-dim)]">
              <span>📍</span> 你这水平约在{" "}
              <b className="font-bold text-[var(--accent)]">C 组</b> ·
              还缺 1 名队友
            </div>
          </div>
        </div>

        {/* Event 2 */}
        <div className="flex gap-3 py-3">
          <div
            className="flex h-20 w-16 shrink-0 items-center justify-center rounded-[10px] text-3xl"
            style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}
          >
            📺
          </div>
          <div className="flex-1">
            <div className="text-[14.5px] font-bold leading-snug">
              苏迪曼杯 2026 · 焦点前瞻
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--txt-dim)]">
              <span>⏰</span> 5 月 25 日 20:00
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--txt-dim)]">
              <span>⭐</span> 你关注的
              <b className="font-bold text-[var(--accent)]">石宇奇</b> 男单出战
            </div>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel className="px-4 py-3.5">
        <AiQuote>
          报名这赛真挺值，认识了一堆同水平球友，现在天天约得到人！
          <br />
          <span className="text-[var(--txt-faint)]">— 🟢 阿凯爱杀球</span>
        </AiQuote>
      </GlassPanel>
    </section>
  );
}
