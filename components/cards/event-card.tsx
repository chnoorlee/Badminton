import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";

export function EventCard() {
  return (
    <section>
      <CardHead
        title="赛事分析"
        subtitle="你的球员，你的赛程"
      />

      {/* Panel 1: match calendar + featured match */}
      <GlassPanel>
        {/* — Section label — */}
        <div className="mb-2 flex items-center gap-1.5">
          <span className="text-[10px] font-semibold tracking-wider text-[var(--accent)] uppercase">
            比赛日历
          </span>
          <span className="h-px flex-1 bg-[var(--line)]" />
        </div>

        {/* Event 1 — BWF ongoing */}
        <div className="flex gap-2 py-2 border-b border-[var(--line)]">
          <div
            className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg text-lg"
            style={{ background: "linear-gradient(160deg, #22e0a1, #0f3a28)" }}
          >
            🏆
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold leading-snug">
              苏迪曼杯 2026
              <span className="ml-1 inline-block rounded-[4px] bg-[var(--accent)] px-1 py-[1px] text-[8px] text-[#06241a] align-middle font-semibold">
                进行中
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-[var(--txt-dim)]">
              ⏰ 5月23日–6月1日 · 厦门
            </div>
          </div>
        </div>

        {/* Event 2 — BWF upcoming */}
        <div className="flex gap-2 py-2 border-b border-[var(--line)]">
          <div
            className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg text-lg"
            style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}
          >
            🏸
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold leading-snug">
              印尼公开赛
              <span className="ml-1 inline-block rounded-[4px] border border-[var(--line)] px-1 py-[1px] text-[8px] text-[var(--txt-dim)] align-middle">
                Super 1000
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-[var(--txt-dim)]">
              ⏰ 6月3–8日 · 雅加达
            </div>
          </div>
        </div>

        {/* Event 3 — domestic */}
        <div className="flex gap-2 py-2">
          <div
            className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg text-lg"
            style={{ background: "linear-gradient(160deg, #ffcf4a, #b8860b)" }}
          >
            🎯
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold leading-snug">
              城市业余羽毛球联赛
              <span className="ml-1 inline-block rounded-[4px] bg-[var(--pink)] px-1 py-[1px] text-[8px] text-white align-middle">
                报名中
              </span>
            </div>
            <div className="mt-1 text-[10.5px] text-[var(--txt-dim)]">
              ⏰ 5–7月周末 · 还缺 <b className="font-bold text-[var(--accent)]">1</b> 名队友
            </div>
          </div>
        </div>

        {/* — Featured match preview — */}
        <div className="mt-2 mb-1 flex items-center gap-1.5">
          <span className="text-[10px] font-semibold tracking-wider text-[var(--accent)] uppercase">
            今晚焦点
          </span>
          <span className="h-px flex-1 bg-[var(--line)]" />
          <span className="text-[9px] text-[var(--txt-faint)]">20:00</span>
        </div>

        <div className="rounded-[11px] bg-[var(--glass-inner)] px-3 py-2.5">
          {/* Head-to-head */}
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div className="text-[13px] font-bold text-[var(--accent)]">石宇奇</div>
              <div className="text-[9px] text-[var(--txt-faint)]">🇨🇳 世界第2</div>
            </div>
            <div className="text-center">
              <div className="text-[14px] font-extrabold text-[var(--txt)]">VS</div>
              <div className="text-[9px] text-[var(--txt-faint)]">近5战 3:2</div>
            </div>
            <div className="text-center">
              <div className="text-[13px] font-bold text-[var(--pink)]">安赛龙</div>
              <div className="text-[9px] text-[var(--txt-faint)]">🇩🇰 世界第1</div>
            </div>
          </div>

          {/* Key points */}
          <div className="mt-2 space-y-1">
            <div className="text-[10.5px] text-[var(--txt-dim)]">
              🔥 <b className="text-[var(--accent)]">石宇奇</b> 近期杀球成功率提升至 78%
            </div>
            <div className="text-[10.5px] text-[var(--txt-dim)]">
              ⚠️ 安赛龙膝伤复出后移动速度下降约 12%
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Panel 2: AI "gets you" moment */}
      <GlassPanel>
        <AiQuote>
          你关注的 <b className="text-[var(--accent)]">安洗莹</b> 明天 14:00 女单半决赛出战山口茜，两人近 3 次交手安洗莹全胜，这次大概率继续压制——记得来看！
        </AiQuote>
      </GlassPanel>
    </section>
  );
}
