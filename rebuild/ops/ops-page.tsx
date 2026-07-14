"use client";

/**
 * 服务端 · 运营总控台(跨馆管理)。
 * 一屏看全部球馆的:场地空闲/使用情况 + 教练情况。数据来自 /venue/venues/overview。
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { venueApi, type CourtState, type VenueOverview } from "../venue/api";

export default function OpsPage() {
  const [venues, setVenues] = useState<VenueOverview[]>([]);
  const [states, setStates] = useState<CourtState[]>([]);

  useEffect(() => {
    venueApi.venuesOverview().then(setVenues).catch(() => {});
    venueApi.meta().then((m) => setStates(m.court_states)).catch(() => {});
  }, []);

  const colorOf = useMemo(() => {
    const m: Record<string, string> = {};
    states.forEach((s) => (m[s.key] = s.color));
    return m;
  }, [states]);

  const totals = useMemo(() => venues.reduce(
    (a, v) => ({
      venues: a.venues + 1, courts: a.courts + v.court_total,
      inUse: a.inUse + v.in_use, free: a.free + v.free, coaches: a.coaches + v.coach_count,
    }),
    { venues: 0, courts: 0, inUse: 0, free: 0, coaches: 0 },
  ), [venues]);

  return (
    <div className="min-h-screen bg-[#0e0e10] text-white">
      <header className="border-b border-white/10 px-5 py-3">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <Link href="/" className="text-sm text-white/60 hover:text-white">← 返回</Link>
          <h1 className="text-xl font-extrabold italic">服务端 · <span className="text-[#c07bff]">运营总控台</span></h1>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-5">
        {/* 全网汇总 */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="球馆" value={totals.venues} color="#c07bff" />
          <Stat label="总场地" value={totals.courts} color="#fff" />
          <Stat label="使用中" value={totals.inUse} color="#FF2D2D" />
          <Stat label="空闲" value={totals.free} color="#22E0A1" />
          <Stat label="教练" value={totals.coaches} color="#4DA3FF" />
        </div>

        {/* 各馆卡片 */}
        <div className="grid gap-4 lg:grid-cols-2">
          {venues.map((v) => (
            <div key={v.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-lg font-extrabold italic">{v.name}</h2>
                <span className="text-xs text-white/40">
                  {v.distance_km != null ? `${v.distance_km}km · ` : ""}{v.court_total} 块场地
                </span>
              </div>

              {/* 场地占用条(按状态分段) */}
              <div className="mb-1 flex h-5 overflow-hidden rounded-md">
                {states.map((s) => {
                  const n = v.by_status[s.key] || 0;
                  if (!n) return null;
                  return (
                    <div key={s.key} title={`${s.key} ${n}`}
                      style={{ width: `${(n / v.court_total) * 100}%`, background: s.color }} />
                  );
                })}
              </div>
              <div className="mb-3 flex justify-between text-xs">
                <span className="text-[#22E0A1]">空闲 <b className="text-sm">{v.free}</b></span>
                <span className="text-white/50">使用中 {v.in_use} / {v.court_total}</span>
              </div>

              {/* 各状态计数 */}
              <div className="mb-3 flex flex-wrap gap-2">
                {states.map((s) => {
                  const n = v.by_status[s.key] || 0;
                  return n ? (
                    <span key={s.key} className="flex items-center gap-1 text-[11px] text-white/60">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: colorOf[s.key] }} />
                      {s.key} {n}
                    </span>
                  ) : null;
                })}
              </div>

              {/* 教练 */}
              <div className="border-t border-white/10 pt-2">
                <div className="mb-1.5 text-xs font-bold text-white/50">教练 {v.coach_count} 位</div>
                <div className="flex flex-wrap gap-1.5">
                  {v.coaches.map((c) => (
                    <span key={c.name} className="rounded-lg bg-white/5 px-2 py-1 text-xs">
                      <b>{c.name}</b>
                      <span className="ml-1 text-white/40">{c.level}</span>
                      {c.specialty ? <span className="ml-1 text-white/30">· {c.specialty}</span> : null}
                    </span>
                  ))}
                  {v.coaches.length === 0 && <span className="text-xs text-white/30">暂无教练</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-3xl font-black italic" style={{ color }}>{value}</div>
      <div className="mt-1 text-xs text-white/50">{label}</div>
    </div>
  );
}
