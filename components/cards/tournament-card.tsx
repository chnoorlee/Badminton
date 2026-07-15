import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TOURNAMENTS, TOURNAMENT_TESTIMONIAL } from "@/lib/expanded-mock-data";
import { cn } from "@/lib/utils";

export function TournamentCard() {
  return (
    <section className="h-full overflow-y-auto hide-scrollbar pb-4 [overscroll-behavior:contain]">
      <CardHead
        title="赛事 · 为你而战"
        subtitle="能打的比赛 + 不能错过的对决"
      />

      <GlassPanel className="stagger-1">
        {TOURNAMENTS.map((event, index) => (
          <div key={event.name}>
            {index > 0 ? <Separator className="bg-[var(--line)]" /> : null}
            <div className={cn("flex gap-2", index === 0 ? "pb-2" : index === TOURNAMENTS.length - 1 ? "pt-2" : "py-2")}>
              <div className="flex h-11 w-10 shrink-0 items-center justify-center rounded-lg text-base" style={{ background: "linear-gradient(160deg, #2a8f63, #0f3a28)" }}>
                {event.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-bold leading-snug">
                  {event.name}
                  {event.status ? (
                    <Badge className={cn("ml-1 h-auto rounded-[4px] border-none px-1 py-[1px] align-middle text-[8px]", event.tone === "pink" ? "bg-[var(--pink)] text-white" : "bg-[var(--gold)] text-[#06241a]")}>
                      {event.status}
                    </Badge>
                  ) : null}
                </div>
                <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
                  {event.prefix} <b className="font-bold text-[var(--accent)]">{event.highlight}</b> {event.suffix}
                </div>
              </div>
            </div>
          </div>
        ))}
      </GlassPanel>

      <GlassPanel className="stagger-3">
        <AiQuote>
          {TOURNAMENT_TESTIMONIAL.quote}
          <br />
          <span className="text-[var(--txt-faint)]">{TOURNAMENT_TESTIMONIAL.author}</span>
        </AiQuote>
      </GlassPanel>
    </section>
  );
}
