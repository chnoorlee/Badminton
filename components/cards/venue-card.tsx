import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { VENUES } from "@/lib/expanded-mock-data";

export function VenueCard({ variation = 0 }: { variation?: number }) {
  const orderedVenues = variation % 2 === 0 ? VENUES : [VENUES[1], VENUES[0], VENUES[2]];
  const [featuredVenue, ...compactVenues] = orderedVenues;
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
            {featuredVenue.name}
          </span>
          <span className="shrink-0 text-[10px] tracking-wider text-[var(--gold)]">
            {featuredVenue.rating}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] text-[var(--txt-dim)]">
          <span>距你 <b className="font-bold text-[var(--accent)]">{featuredVenue.distance}</b></span>
          <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[9px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            {featuredVenue.time}
          </span>
          <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[9px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            <b className="font-bold text-[var(--accent)]">{featuredVenue.price}</b>/h
          </span>
        </div>
        <AiQuote>{featuredVenue.reason || "按你这次更看重的距离和空场时间，AI 把它排在了前面。"}</AiQuote>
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
        {compactVenues.map((venue, index) => (
          <div key={venue.name}>
            {index > 0 ? <Separator className="bg-[var(--line)]" /> : null}
            <div className={index === 0 ? "flex items-center justify-between gap-2 pb-2" : "flex items-center justify-between gap-2 pt-2"}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold">{venue.name}</div>
                <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
                  <b className="font-bold text-[var(--accent)]">{venue.distance}</b> · {venue.time} · <b className="font-bold text-[var(--accent)]">{venue.price}</b>/h · {venue.rating}
                </div>
              </div>
              <Button size="xs" className="h-[28px] shrink-0 rounded-[8px] border-none px-3 text-[10px] font-semibold text-[#06241a]" style={{ background: "linear-gradient(135deg, var(--accent), #1ab882)", boxShadow: "0 0 10px var(--accent-glow)" }}>
                预订
              </Button>
            </div>
          </div>
        ))}
      </GlassPanel>
    </section>
  );
}
