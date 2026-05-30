import { Star, Navigation, Crown } from "lucide-react";
import {
  type Court,
  type SortKey,
  valueScore,
  valueLabel,
  drivingMinutes,
} from "@/lib/courts";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "value", label: "性价比" },
  { key: "distance", label: "距离" },
  { key: "rating", label: "评分" },
];

interface CourtSheetProps {
  courts: Court[];
  selectedId: string | null;
  kingId: string;
  sortKey: SortKey;
  onSortChange: (key: SortKey) => void;
  onSelect: (id: string) => void;
}

export function CourtSheet({
  courts,
  selectedId,
  kingId,
  sortKey,
  onSortChange,
  onSelect,
}: CourtSheetProps) {
  return (
    <div
      className="absolute inset-x-0 bottom-0 z-30 flex flex-col rounded-t-[22px] border-t border-[var(--line)] bg-[rgba(9,24,17,0.82)] backdrop-blur-[20px]"
      style={{ height: 350, boxShadow: "0 -16px 40px rgba(0,0,0,.45)" }}
    >
      {/* 抓手 */}
      <div className="flex shrink-0 justify-center pt-2.5 pb-1">
        <span className="h-1 w-9 rounded-full bg-white/22" />
      </div>

      {/* 头部 + 排序 */}
      <div className="flex shrink-0 items-center justify-between px-4 pb-2">
        <div>
          <h2 className="text-[15px] font-bold text-[var(--txt)]">
            附近球馆
            <span className="ml-1.5 text-[11px] font-medium text-[var(--txt-faint)]">
              {courts.length} 家 · 3km 内
            </span>
          </h2>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-white/8 p-[3px]">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => onSortChange(s.key)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                sortKey === s.key
                  ? "bg-[var(--accent)] text-[#06241a]"
                  : "text-[var(--txt-dim)]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 列表 */}
      <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {courts.map((court) => {
          const score = valueScore(court);
          const active = court.id === selectedId;
          const isKing = court.id === kingId;
          return (
            <button
              key={court.id}
              onClick={() => onSelect(court.id)}
              className={`mb-2.5 block w-full rounded-[15px] border px-3 py-2.5 text-left transition ${
                active
                  ? "border-[var(--accent)] bg-[rgba(34,224,161,0.10)]"
                  : "border-[var(--line)] bg-[var(--glass)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-[13px] font-bold text-[var(--txt)]">
                    {court.name}
                  </span>
                  {isKing && (
                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-[5px] bg-[var(--gold)] px-1 py-px text-[8.5px] font-bold text-[#3a2c00]">
                      <Crown size={9} strokeWidth={2.5} />
                      性价比之王
                    </span>
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[var(--gold)]">
                  <Star size={11} fill="currentColor" strokeWidth={0} />
                  {court.rating.toFixed(1)}
                </span>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--txt-dim)]">
                <span>
                  距你{" "}
                  <b className="font-bold text-[var(--accent)]">
                    {court.distanceKm}km
                  </b>
                </span>
                <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[9px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
                  驾车约 {drivingMinutes(court.distanceKm)} 分钟
                </span>
                <span className="relative pl-2 before:absolute before:left-0 before:top-1/2 before:h-[9px] before:w-px before:-translate-y-1/2 before:bg-[var(--line)]">
                  {court.openSlot}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[15px] font-extrabold text-[var(--accent)]">
                  ¥{court.pricePerHour}
                  <span className="ml-0.5 text-[10px] font-medium text-[var(--txt-faint)]">
                    /小时
                  </span>
                </span>
                <span className="flex flex-wrap justify-end gap-1">
                  {court.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-[6px] bg-white/8 px-1.5 py-px text-[9.5px] text-[var(--txt-dim)]"
                    >
                      {t}
                    </span>
                  ))}
                </span>
              </div>

              {/* 性价比条 */}
              <div className="mt-2">
                <div className="mb-1 flex justify-between text-[11px] text-[var(--txt-dim)]">
                  <span>
                    性价比
                    <span className="ml-1 text-[10px] text-[var(--txt-faint)]">
                      {valueLabel(score)}
                    </span>
                  </span>
                  <span className="font-semibold text-[var(--txt)]">{score}%</span>
                </div>
                <div className="h-[6px] overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${score}%`,
                      background: "linear-gradient(90deg, var(--accent), #7af7c8)",
                    }}
                  />
                </div>
              </div>

              {active && (
                <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-[11px] bg-[var(--accent)] py-2 text-[12px] font-bold text-[#06241a]">
                  <Navigation size={13} strokeWidth={2.5} fill="currentColor" />
                  已为你规划路线 · 出发
                </div>
              )}
            </button>
          );
        })}
        <p className="pb-1 text-center text-[10px] text-[var(--txt-faint)]">
          数据由 AI 综合点评 · 价格 · 距离实时排序
        </p>
      </div>
    </div>
  );
}
