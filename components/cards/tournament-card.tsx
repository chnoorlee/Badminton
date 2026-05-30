import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function TournamentCard() {
  return (
    <section className="h-full overflow-y-auto hide-scrollbar pb-4 [overscroll-behavior:contain]">
      <CardHead
        title="赛事 · 为你而战"
        subtitle="能打的比赛 + 不能错过的对决"
      />

      <GlassPanel className="stagger-1">
        {/* Joinable tournament 1 */}
        <div className="flex gap-2 pb-2">
          <div
            className="flex h-11 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}
          >
            🏆
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold leading-snug">
              2026 城市业余羽毛球联赛
              <Badge className="ml-1 rounded-[4px] bg-[var(--pink)] px-1 py-[1px] text-[8px] text-white border-none h-auto align-middle">
                报名中
              </Badge>
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
              ⏰ 5月–7月 · 每周末 ·{" "}
              <b className="font-bold text-[var(--accent)]">C 组</b> 还缺 1 人
            </div>
          </div>
        </div>

        <Separator className="bg-[var(--line)]" />

        {/* Joinable tournament 2 */}
        <div className="flex gap-2 py-2">
          <div
            className="flex h-11 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}
          >
            🤝
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold leading-snug">
              周末双打邀请赛
              <Badge className="ml-1 rounded-[4px] bg-[var(--gold)] px-1 py-[1px] text-[8px] text-[#06241a] border-none h-auto align-middle">
                即将截止
              </Badge>
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
              ⏰ 本周六 14:00 ·{" "}
              <b className="font-bold text-[var(--accent)]">D 组</b> 已报 12 组
            </div>
          </div>
        </div>

        <Separator className="bg-[var(--line)]" />

        {/* Spectator event */}
        <div className="flex gap-2 pt-2">
          <div
            className="flex h-11 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}
          >
            📺
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold leading-snug">
              苏迪曼杯 2026 · 焦点前瞻
            </div>
            <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
              ⏰ 5月25日 20:00 · ⭐{" "}
              <b className="font-bold text-[var(--accent)]">石宇奇</b> 男单出战
            </div>
          </div>
        </div>
      </GlassPanel>

      <GlassPanel className="stagger-3">
        <AiQuote>
          报名这赛真挺值，认识了一堆同水平球友，现在天天约得到人！
          <br />
          <span className="text-[var(--txt-faint)]">— 🟢 阿凯爱杀球</span>
        </AiQuote>
      </GlassPanel>
    </section>
  );
}
