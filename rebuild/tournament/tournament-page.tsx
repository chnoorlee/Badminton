"use client";

/**
 * 赛事浏览页(小程序内「详情」形态)。
 * 左侧赛事系列(120)+ 右侧历届赛事(459),点赛事深链到中羽在线看完整签表/对阵。
 * 数据来自服务端 /tournament/*(中羽在线爬取,过 SHA256 PoW 盾)。
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { tourApi, type Event, type Series } from "./api";
import { EventDetail } from "./event-detail";

export default function TournamentPage() {
  const [series, setSeries] = useState<Series[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [selected, setSelected] = useState<Event | null>(null);
  const [counts, setCounts] = useState({ series: 0, events: 0, entries: 0, matches: 0 });

  useEffect(() => {
    tourApi.counts().then(setCounts).catch(() => {});
    tourApi.series().then((s) => {
      setSeries(s);
      if (s.length) setActive(s[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (active == null) return;
    tourApi.events(active).then(setEvents).catch(() => setEvents([]));
  }, [active]);

  const activeName = useMemo(
    () => series.find((s) => s.id === active)?.name ?? "",
    [series, active],
  );

  return (
    <div className="min-h-screen bg-[#0e0e10] text-white" data-theme="dark">
      <header className="border-b border-white/10 px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-baseline justify-between">
          <div className="flex items-baseline gap-3">
            <Link href="/" className="text-sm text-white/60 hover:text-white">← 返回</Link>
            <h1 className="text-xl font-extrabold italic">
              羽坛<span className="text-[#ff2d2d]">赛事</span>
            </h1>
          </div>
          <span className="text-xs text-white/40">
            {counts.series} 系列 · {counts.events} 赛事 · {counts.matches} 对阵
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl grid-cols-[minmax(120px,180px)_1fr] gap-4 p-4">
        {/* 系列列表 */}
        <aside className="max-h-[80vh] overflow-y-auto">
          <div className="flex flex-col gap-1">
            {series.map((s) => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`rounded-lg px-3 py-2 text-left text-xs font-bold transition ${
                  active === s.id ? "bg-[#ff2d2d] text-white" : "bg-white/[0.04] text-white/70 hover:bg-white/10"
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </aside>

        {/* 历届赛事 */}
        <main>
          <h2 className="mb-3 text-sm font-bold text-white/60">{activeName} · 历届</h2>
          <div className="flex flex-col gap-2">
            {events.map((e) => (
              <button
                key={e.tid}
                onClick={() => setSelected(e)}
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left transition hover:border-[#ff2d2d]/50"
              >
                <div className="flex items-center gap-3">
                  {e.year && (
                    <span className="text-2xl font-black italic text-[#ff2d2d]">{e.year}</span>
                  )}
                  <div>
                    <span className="text-sm font-semibold text-white/90">{e.name}</span>
                    {(e.location || e.level) && (
                      <div className="text-[11px] text-white/40">{[e.level, e.location].filter(Boolean).join(" · ")}</div>
                    )}
                  </div>
                </div>
                <span className="text-xs text-white/40 group-hover:text-[#ff2d2d]">名单/对阵 →</span>
              </button>
            ))}
            {events.length === 0 && (
              <div className="py-10 text-center text-sm text-white/40">选择左侧系列查看历届</div>
            )}
          </div>
        </main>
      </div>

      {selected && <EventDetail event={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
