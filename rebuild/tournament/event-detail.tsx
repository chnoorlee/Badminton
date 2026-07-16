"use client";

/**
 * 单届赛事详情下钻:元信息 + 名单(逐项目种子)/ 对阵(逐日,按场地分组)。
 * 数据走 /tournament/event|entries|matches。
 */
import { useEffect, useMemo, useState } from "react";
import { tourApi, PROJECT_TYPES, type Event, type Entry, type Match } from "./api";

export function EventDetail({ event, onClose }: { event: Event; onClose: () => void }) {
  const tid = event.tid;
  const [dates, setDates] = useState<string[]>([]);
  const [tab, setTab] = useState<"entries" | "matches">("entries");
  const [proj, setProj] = useState(6);
  const [date, setDate] = useState<string>("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [cnt, setCnt] = useState({ entries: 0, matches: 0 });

  useEffect(() => {
    tourApi.eventDetail(tid).then((d) => {
      setDates(d.dates);
      setCnt({ entries: d.entries, matches: d.matches });
      // 有对阵优先显示对阵,否则名单
      if (d.matches > 0 && d.dates[0]) {
        setTab("matches");
        setDate(d.dates[0]);
      } else {
        setTab("entries");
      }
    }).catch(() => {});
  }, [tid]);

  useEffect(() => {
    if (tab === "entries") tourApi.entries(tid, proj).then(setEntries).catch(() => setEntries([]));
  }, [tid, tab, proj]);

  useEffect(() => {
    if (tab === "matches" && date) tourApi.matches(tid, date).then(setMatches).catch(() => setMatches([]));
  }, [tid, tab, date]);

  // 对阵按场地分组
  const byCourt = useMemo(() => {
    const m = new Map<string, Match[]>();
    matches.forEach((x) => {
      const k = x.court || "场地";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(x);
    });
    return Array.from(m.entries());
  }, [matches]);

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="mx-auto my-6 max-w-3xl rounded-2xl border border-white/10 bg-[#141416] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头 */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-lg font-black italic">{event.name}</div>
            <div className="mt-1 flex flex-wrap gap-2 text-xs text-white/60">
              {event.level && <span className="rounded bg-[#ff2d2d]/15 px-2 py-0.5 text-[#ff6a6a]">{event.level}</span>}
              {event.location && <span className="rounded bg-white/10 px-2 py-0.5">{event.location}</span>}
              {event.date_start && <span className="rounded bg-white/10 px-2 py-0.5">{event.date_start} ~ {event.date_end}</span>}
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg border border-white/20 px-3 py-1 text-sm text-white/70 hover:text-white">关闭</button>
        </div>

        {/* 名单 / 对阵 tab */}
        <div className="mt-4 flex gap-2 border-b border-white/10 pb-2">
          <TabBtn on={tab === "entries"} onClick={() => setTab("entries")}>名单 · 种子 {cnt.entries}</TabBtn>
          <TabBtn on={tab === "matches"} onClick={() => setTab("matches")}>对阵 {cnt.matches}</TabBtn>
        </div>

        {tab === "entries" ? (
          <>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PROJECT_TYPES.map((p) => (
                <Pill key={p.type} on={p.type === proj} onClick={() => setProj(p.type)}>{p.name}</Pill>
              ))}
            </div>
            {entries.length ? (
              <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {entries.map((e) => (
                  <div key={e.id} className="flex items-center gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-sm">
                    <span className="min-w-[2.2rem] rounded bg-[#ff2d2d]/20 px-1.5 py-0.5 text-center text-[11px] font-bold text-[#ff8a8a]">{e.seed}</span>
                    <span className="truncate">{e.player}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-white/40">该项目暂无名单(往届赛事看「对阵」)</div>
            )}
          </>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {dates.map((d) => (
                <Pill key={d} on={d === date} onClick={() => setDate(d)}>{d.slice(5)}</Pill>
              ))}
            </div>
            {byCourt.length ? (
              <div className="mt-3 space-y-4">
                {byCourt.map(([court, ms]) => (
                  <div key={court}>
                    <div className="mb-1.5 text-xs font-bold text-[#4DA3FF]">{court}</div>
                    <div className="space-y-1">
                      {ms.map((m) => (
                        <div key={m.id} className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-2 text-sm">
                          <span className="min-w-[3.5rem] text-[11px] text-white/40">{m.project} {m.round}</span>
                          <span className="flex-1 text-right">{m.seed_a && <em className="not-italic text-white/40">({m.seed_a}) </em>}{m.player_a}</span>
                          <span className="rounded bg-white/10 px-2 py-0.5 text-xs font-bold">{m.games_a}-{m.games_b}</span>
                          <span className="flex-1">{m.seed_b && <em className="not-italic text-white/40">({m.seed_b}) </em>}{m.player_b}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-white/40">该日暂无对阵(未来赛事赛程未出)</div>
            )}
          </>
        )}

        <a href={event.url} target="_blank" rel="noreferrer" className="mt-4 block text-center text-xs text-white/40 hover:text-[#ff2d2d]">中羽在线原站 ↗</a>
      </div>
    </div>
  );
}

function TabBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={"rounded-t-lg px-3 py-1.5 text-sm font-bold " + (on ? "bg-white/10 text-white" : "text-white/50 hover:text-white/80")}>
      {children}
    </button>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={"rounded-full px-3 py-1 text-xs font-bold transition " + (on ? "bg-[#ff2d2d] text-white" : "border border-white/15 text-white/70 hover:border-white/40")}>
      {children}
    </button>
  );
}
