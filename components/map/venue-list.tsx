"use client";

import { Star, Sparkles, Navigation, ChevronRight } from "lucide-react";
import { type Court, drivingMinutes } from "@/lib/courts";
import { AiQuote } from "@/components/ui/glass-panel";
import { cn } from "@/lib/utils";

function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-[1.5px]">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={0}
          fill="currentColor"
          className={i < full ? "text-[var(--gold)]" : "text-white/15"}
        />
      ))}
    </span>
  );
}

interface VenueListProps {
  optimal: Court;
  secondary: Court[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function VenueList({
  optimal,
  secondary,
  selectedId,
  onSelect,
}: VenueListProps) {
  const optimalActive = optimal.id === selectedId;

  return (
    <div className="px-3.5">
      {/* —— 最优结果（主推卡片）—— */}
      <button
        onClick={() => onSelect(optimal.id)}
        className={cn(
          "group block w-full rounded-[20px] border px-3.5 pb-3.5 pt-3 text-left",
          "bg-[var(--glass)] backdrop-blur-[18px]",
          "transition-[transform,box-shadow,border-color] duration-300 ease-out",
          optimalActive
            ? "border-[var(--accent)]/70 shadow-[0_14px_40px_rgba(0,0,0,.4),0_0_22px_var(--accent-glow)] -translate-y-px"
            : "border-[var(--line)] shadow-[0_8px_30px_rgba(0,0,0,.3)]"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[var(--accent)] to-[#16c98e] px-2 py-[3px] text-[10px] font-extrabold text-[#06241a] shadow-[0_0_14px_var(--accent-glow)]">
            <Sparkles size={11} strokeWidth={2.6} />
            最优结果
          </span>
          <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--gold)]">
            <Stars rating={optimal.rating} />
            {optimal.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-2 text-[17px] font-extrabold leading-tight text-[var(--txt)]">
          {optimal.name}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--txt-dim)]">
          <span>
            距你 <b className="font-bold text-[var(--accent)]">{optimal.distanceKm}km</b>
          </span>
          <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[10px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            {optimal.openSlot}
          </span>
          <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[10px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
            <b className="font-bold text-[var(--accent)]">¥{optimal.pricePerHour}</b>/h
          </span>
        </div>

        <AiQuote>{optimal.aiQuote}</AiQuote>

        <div
          className="mt-2.5 flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] text-[14px] font-extrabold text-[#06241a] transition-transform duration-150 group-active:scale-[0.985]"
          style={{
            background: "linear-gradient(135deg, var(--accent), #16c98e)",
            boxShadow: "0 8px 22px rgba(34,224,161,0.34)",
          }}
        >
          <Navigation size={15} strokeWidth={2.6} fill="currentColor" />
          立即预订
        </div>
      </button>

      {/* —— 次选结果（两张副卡片）—— */}
      <div className="mt-2.5 flex items-center gap-1.5 px-0.5">
        <span className="text-[10.5px] font-semibold tracking-wide text-[var(--txt-faint)]">
          次选 · 还可以看看
        </span>
        <span className="h-px flex-1 bg-[var(--line)]" />
      </div>

      <div className="mt-2 space-y-2">
        {secondary.map((court) => {
          const active = court.id === selectedId;
          return (
            <button
              key={court.id}
              onClick={() => onSelect(court.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-[15px] border px-3 py-2.5 text-left",
                "transition-[transform,border-color,background-color] duration-300 ease-out",
                active
                  ? "border-[var(--accent)]/60 bg-[rgba(34,224,161,0.08)]"
                  : "border-[var(--line)] bg-[var(--surface-elevated)]"
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="shrink-0 rounded-[5px] border border-[var(--line)] bg-white/5 px-1.5 py-px text-[8.5px] font-semibold text-[var(--txt-faint)]">
                    次选
                  </span>
                  <span className="truncate text-[13px] font-bold text-[var(--txt)]">
                    {court.name}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-x-2 gap-y-0.5 text-[10.5px] text-[var(--txt-dim)]">
                  <b className="font-bold text-[var(--accent)]">{court.distanceKm}km</b>
                  <span className="text-[var(--txt-faint)]">·</span>
                  <span>驾车 {drivingMinutes(court.distanceKm)} 分</span>
                  <span className="text-[var(--txt-faint)]">·</span>
                  <b className="font-bold text-[var(--accent)]">¥{court.pricePerHour}</b>
                  <span className="ml-auto flex items-center gap-0.5 text-[var(--gold)]">
                    <Star size={10} strokeWidth={0} fill="currentColor" />
                    {court.rating.toFixed(1)}
                  </span>
                </div>
              </div>
              <span
                className={cn(
                  "flex shrink-0 items-center gap-0.5 rounded-[10px] px-3 py-2 text-[11.5px] font-bold transition-colors",
                  active
                    ? "bg-[var(--accent)] text-[#06241a]"
                    : "border border-[var(--accent)]/35 bg-[rgba(34,224,161,0.10)] text-[var(--accent)]"
                )}
              >
                预订
                <ChevronRight size={13} strokeWidth={2.6} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
