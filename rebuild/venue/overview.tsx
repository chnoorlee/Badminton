"use client";

/**
 * 场馆管理台(单馆·本馆)。给场馆管理人员看的一屏概览:
 *  - 场地实况:每块场地(#1…)的占用状态(5 类,配色),点击可改状态
 *  - 使用概览:总数 / 使用中 / 空闲
 *  - 竞赛:开放时间 + 报名人数
 *  - 教练:在职名单
 *  - 对局记录:已结束对局查询
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  venueApi,
  type Coach,
  type Competition,
  type CourtState,
  type CourtUnit,
  type FloorSummary,
  type Match,
} from "./api";

export default function VenueHome() {
  const [floor, setFloor] = useState<CourtUnit[]>([]);
  const [summary, setSummary] = useState<FloorSummary | null>(null);
  const [states, setStates] = useState<CourtState[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [comps, setComps] = useState<Competition[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [sel, setSel] = useState<CourtUnit | null>(null);

  const reloadFloor = useCallback(() => {
    venueApi.floor().then(setFloor).catch(() => {});
    venueApi.summary().then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    reloadFloor();
    venueApi.meta().then((m) => setStates(m.court_states)).catch(() => {});
    venueApi.coaches().then(setCoaches).catch(() => {});
    venueApi.competitions().then(setComps).catch(() => {});
    venueApi.completedMatches(20).then(setMatches).catch(() => {});
  }, [reloadFloor]);

  const colorOf = useMemo(() => {
    const m: Record<string, string> = {};
    states.forEach((s) => (m[s.key] = s.color));
    return m;
  }, [states]);

  const apply = async (status: string, note: string) => {
    if (!sel) return;
    await venueApi.setCourtStatus(sel.id, status, note);
    setSel(null);
    reloadFloor();
  };

  return (
    <div className="mx-auto max-w-5xl p-5 text-white">
      <div className="mb-1 flex items-baseline justify-between">
        <h1 className="text-2xl font-extrabold italic">星跃羽毛球中心 · 管理台</h1>
        <Link href="/venue/referee" className="rounded-lg bg-[#FF2D2D] px-3 py-1.5 text-sm font-bold">
          裁判计分台 →
        </Link>
      </div>
      <p className="mb-5 text-sm text-white/50">本馆实况 · 场地 / 竞赛 / 教练 / 对局记录</p>

      {/* 概览数字 */}
      {summary && (
        <div className="mb-5 grid grid-cols-3 gap-3">
          <Stat label="总场地" value={summary.total} color="#fff" />
          <Stat label="使用中" value={summary.in_use} color="#FF2D2D" />
          <Stat label="空闲" value={summary.free} color="#22E0A1" />
        </div>
      )}

      {/* 场地实况图 */}
      <section className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white/70">场地实况(点击改状态)</h2>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {floor.map((u) => (
            <button
              key={u.id}
              onClick={() => setSel(u)}
              className="flex aspect-square flex-col items-center justify-center rounded-lg p-1 text-center transition hover:ring-2 hover:ring-white/40"
              style={{ background: colorOf[u.status] ?? "#2f3138" }}
              title={u.note}
            >
              <span className="text-lg font-black italic">#{u.no}</span>
              <span className="line-clamp-2 text-[9px] leading-tight opacity-90">
                {u.status === "空闲" ? "空闲" : u.note || u.status}
              </span>
            </button>
          ))}
        </div>
        {/* 图例 */}
        <div className="mt-3 flex flex-wrap gap-3">
          {states.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5 text-xs text-white/60">
              <span className="h-3 w-3 rounded" style={{ background: s.color }} />
              {s.key}
            </span>
          ))}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {/* 竞赛 */}
        <section>
          <h2 className="mb-2 text-sm font-bold text-white/70">竞赛 · 报名</h2>
          <div className="space-y-2">
            {comps.map((c) => (
              <div key={c.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{c.name}</span>
                  <span className="rounded bg-[#FF2D2D]/20 px-2 py-0.5 text-xs font-bold text-[#ff8a8a]">
                    {c.status}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-4 text-xs text-white/50">
                  <span>报名开放 {c.signup_open || "—"}</span>
                  <span className="text-[#22E0A1]">已报名 <b className="text-sm">{c.registered ?? 0}</b> 人</span>
                </div>
              </div>
            ))}
            {comps.length === 0 && <Empty>暂无竞赛</Empty>}
          </div>

          {/* 教练 */}
          <h2 className="mb-2 mt-5 text-sm font-bold text-white/70">在职教练</h2>
          <div className="space-y-2">
            {coaches.map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4DA3FF]/20 text-sm font-black text-[#4DA3FF]">
                  {c.name[0]}
                </span>
                <div className="flex-1">
                  <div className="font-bold">{c.name} <span className="ml-1 text-xs text-white/40">{c.level}</span></div>
                  <div className="text-xs text-white/50">{c.specialty}</div>
                </div>
                <span className="text-xs text-white/40">{c.status}</span>
              </div>
            ))}
            {coaches.length === 0 && <Empty>暂无教练</Empty>}
          </div>
        </section>

        {/* 对局记录 */}
        <section>
          <h2 className="mb-2 text-sm font-bold text-white/70">对局记录(已结束 {matches.length})</h2>
          <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
            {matches.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                <span className="truncate">
                  <b className={m.winner === "a" ? "text-[#22E0A1]" : ""}>{m.side_a}</b>
                  <span className="mx-1 text-white/30">vs</span>
                  <b className={m.winner === "b" ? "text-[#22E0A1]" : ""}>{m.side_b}</b>
                </span>
                <span className="tabular-nums text-white/60">
                  {m.games_a}:{m.games_b} · bo{m.best_of}
                </span>
              </div>
            ))}
            {matches.length === 0 && <Empty>暂无已结束对局</Empty>}
          </div>
        </section>
      </div>

      {/* 改状态弹层 */}
      {sel && (
        <StatusPicker court={sel} states={states} onApply={apply} onClose={() => setSel(null)} />
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-4xl font-black italic" style={{ color }}>{value}</div>
      <div className="mt-1 text-xs text-white/50">{label}</div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center text-xs text-white/40">{children}</div>;
}

function StatusPicker({ court, states, onApply, onClose }: {
  court: CourtUnit; states: CourtState[];
  onApply: (status: string, note: string) => void; onClose: () => void;
}) {
  const [status, setStatus] = useState(court.status);
  const [note, setNote] = useState(court.note);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-[#17171b] p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 text-lg font-extrabold italic">场地 #{court.no} · 改状态</div>
        <div className="mb-3 grid grid-cols-1 gap-1.5">
          {states.map((s) => (
            <button
              key={s.key}
              onClick={() => setStatus(s.key)}
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-bold"
              style={{
                borderColor: status === s.key ? s.color : "rgba(255,255,255,.12)",
                background: status === s.key ? `${s.color}22` : "transparent",
              }}
            >
              <span className="h-3.5 w-3.5 rounded" style={{ background: s.color }} />
              {s.key}
            </button>
          ))}
        </div>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="备注:谁在用 / 竞赛名 / 预定人"
          className="mb-3 w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 rounded-lg border border-white/20 py-2 text-sm font-bold">取消</button>
          <button onClick={() => onApply(status, note)} className="flex-1 rounded-lg bg-[#FF2D2D] py-2 text-sm font-extrabold">保存</button>
        </div>
      </div>
    </div>
  );
}
