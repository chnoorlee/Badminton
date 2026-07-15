import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TOURNAMENTS, TOURNAMENT_TESTIMONIAL } from "@/lib/expanded-mock-data";
import { cn } from "@/lib/utils";

export function TournamentCard() {
  // Match kicks off at 20:00 today; before that "设提醒" is primary
  const matchLive = false;
  const primary = matchLive ? "live" : "remind";

  const [reminders, setReminders] = useState<Record<string, boolean>>({
    ...Object.fromEntries(MATCHES.map((m) => [m.id, m.defaultReminder])),
    tomorrow: false,
  });
  const [following, setFollowing] = useState<Record<string, boolean>>({
    axelsen: false,
    shiyuqi: false,
    anseyoung: false,
    yamaguchi: false,
  });

  const toggle = (id: string) =>
    setReminders((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleFollow = (id: string) =>
    setFollowing((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section className="h-full flex flex-col overflow-hidden">
      <CardHead
        title="赛事分析"
        subtitle="你关心的比赛，都在这里等着你"
      />

      {/* Panel 1: showdown poster */}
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
      <GlassPanel className="stagger-2">
        <div className="flex gap-1.5">
          {MATCHES.map((match) => {
            const bellOn = reminders[match.id];
            const hl = match.highlight;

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
