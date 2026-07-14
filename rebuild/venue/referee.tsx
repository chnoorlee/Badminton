"use client";

/**
 * 裁判计分台。快速建对局(选分制 + 局数) → 记分牌计分 + 实时 timeline。
 * 每次得分点一个「得分原因」按钮:该方 +1 并记录原因(统一「对方失误/本方制胜」视角);支持撤销。
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  venueApi,
  type BestOfOption,
  type FormatPreset,
  type Match,
  type ScoreEvent,
  type ScoreReason,
} from "./api";

/** 记分牌一侧(模块级组件,避免 render 内重建)。 */
function ScoreSide({ name, score, color, reasons, disabled, onScore }: {
  name: string; score: number; color: string;
  reasons: ScoreReason[]; disabled: boolean; onScore: (key: string) => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <div className="text-lg font-bold">{name}</div>
      <div className="text-7xl font-black italic tabular-nums" style={{ color }}>{score}</div>
      <div className="grid w-full grid-cols-2 gap-1.5">
        {reasons.map((r) => (
          <button key={r.key} disabled={disabled} onClick={() => onScore(r.key)}
            className="rounded-lg border border-white/15 bg-white/5 px-2 py-2 text-xs font-bold disabled:opacity-30"
            style={{ borderColor: `${color}55` }}>
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RefereePage() {
  const [reasons, setReasons] = useState<ScoreReason[]>([]);
  const [formats, setFormats] = useState<FormatPreset[]>([]);
  const [bestOfs, setBestOfs] = useState<BestOfOption[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [active, setActive] = useState<Match | null>(null);
  const [events, setEvents] = useState<ScoreEvent[]>([]);
  const [aName, setAName] = useState("选手 A");
  const [bName, setBName] = useState("选手 B");
  const [fmtKey, setFmtKey] = useState("21");
  const [bestOf, setBestOf] = useState(3);

  useEffect(() => {
    venueApi.meta().then((m) => {
      setReasons(m.score_reasons);
      setFormats(m.format_presets);
      setBestOfs(m.best_of_options);
    });
    venueApi.matches().then(setMatches);
  }, []);

  const label = useCallback(
    (key: string) => reasons.find((r) => r.key === key)?.label ?? key,
    [reasons],
  );

  const loadEvents = useCallback((id: number) => {
    venueApi.events(id).then(setEvents).catch(() => setEvents([]));
  }, []);

  const open = async (id: number) => {
    setActive(await venueApi.getMatch(id));
    loadEvents(id);
  };

  const create = async () => {
    const f = formats.find((x) => x.key === fmtKey);
    const m = await venueApi.addMatch({
      side_a: aName || "选手 A",
      side_b: bName || "选手 B",
      target_points: f?.target_points,
      win_by: f?.win_by,
      cap_points: f?.cap_points,
      best_of: bestOf,
    });
    await venueApi.startMatch(m.id);
    await open(m.id);
    venueApi.matches().then(setMatches);
  };

  const doScore = async (side: "a" | "b", reason: string) => {
    if (!active || active.winner) return;
    setActive(await venueApi.score(active.id, side, reason));
    loadEvents(active.id);
  };
  const doUndo = async () => {
    if (!active) return;
    setActive(await venueApi.undo(active.id));
    loadEvents(active.id);
  };

  // ---------- 未选对局:建/选 ----------
  if (!active) {
    return (
      <div className="mx-auto max-w-xl p-6 text-white">
        <div className="mb-4 flex items-center gap-3">
          <Link href="/venue" className="text-sm text-white/60 hover:text-white">← 场馆端</Link>
          <h1 className="text-xl font-extrabold italic">裁判计分台</h1>
        </div>
        <div className="mb-6 space-y-3 rounded-xl bg-white/5 p-4">
          <div className="text-sm font-bold text-white/70">快速开台</div>
          <div className="flex gap-2">
            <input value={aName} onChange={(e) => setAName(e.target.value)} placeholder="选手 A"
              className="flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/40" />
            <span className="self-center text-white/40">vs</span>
            <input value={bName} onChange={(e) => setBName(e.target.value)} placeholder="选手 B"
              className="flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/40" />
          </div>
          {/* 得分制:按钮式选择(替代原生下拉,保证可点) */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-white/50">得分制</div>
            <div className="flex flex-wrap gap-1.5">
              {formats.map((f) => (
                <button key={f.key} onClick={() => setFmtKey(f.key)}
                  className="rounded-lg border px-3 py-1.5 text-sm font-bold transition"
                  style={fmtKey === f.key
                    ? { borderColor: "#FF2D2D", background: "rgba(255,45,45,.15)", color: "#fff" }
                    : { borderColor: "rgba(255,255,255,.15)", color: "rgba(255,255,255,.6)" }}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          {/* 局数 */}
          <div>
            <div className="mb-1.5 text-xs font-bold text-white/50">局数</div>
            <div className="flex flex-wrap gap-1.5">
              {bestOfs.map((b) => (
                <button key={b.value} onClick={() => setBestOf(b.value)}
                  className="rounded-lg border px-3 py-1.5 text-sm font-bold transition"
                  style={bestOf === b.value
                    ? { borderColor: "#FF2D2D", background: "rgba(255,45,45,.15)", color: "#fff" }
                    : { borderColor: "rgba(255,255,255,.15)", color: "rgba(255,255,255,.6)" }}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={create}
            className="w-full rounded-lg bg-[#FF2D2D] py-2.5 text-sm font-extrabold uppercase italic">
            开始计分 ▶
          </button>
        </div>

        {matches.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-bold text-white/70">进行中 / 历史对局(近 {Math.min(matches.length, 12)}/{matches.length})</div>
            {matches.slice().reverse().slice(0, 12).map((m) => (
              <button key={m.id} onClick={() => open(m.id)}
                className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
                <span>#{m.id} {m.side_a} vs {m.side_b}</span>
                <span className="tabular-nums text-white/60">
                  {m.games_a}:{m.games_b} 局 · {m.score_a}:{m.score_b} · bo{m.best_of} · {m.status}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ---------- 记分牌 ----------
  const ended = !!active.winner;

  return (
    <div className="mx-auto max-w-2xl p-4 text-white">
      <div className="mb-3 flex items-center justify-between text-xs text-white/60">
        <div className="flex items-center gap-3">
          <button onClick={() => { setActive(null); setEvents([]); }} className="hover:text-white">← 对局列表</button>
          <Link href="/venue" className="hover:text-white">← 场馆端</Link>
        </div>
        <span>
          赛制 {active.target_points}/{active.win_by}{active.cap_points ? `/cap${active.cap_points}` : ""} · bo{active.best_of} ·
          局 {active.games_a}:{active.games_b} · 第 {active.current_game} 局 · {active.status}
        </span>
      </div>

      {ended && (
        <div className="mb-3 rounded-lg bg-[#FF2D2D] py-2 text-center text-sm font-extrabold uppercase italic">
          🏆 {active.winner === "a" ? active.side_a : active.side_b} 获胜
        </div>
      )}

      <div className="flex gap-4 rounded-2xl bg-black/40 p-5">
        <ScoreSide name={active.side_a} score={active.score_a} color="#FF2D2D"
          reasons={reasons} disabled={ended} onScore={(k) => doScore("a", k)} />
        <div className="w-px bg-white/10" />
        <ScoreSide name={active.side_b} score={active.score_b} color="#4DA3FF"
          reasons={reasons} disabled={ended} onScore={(k) => doScore("b", k)} />
      </div>

      <button onClick={doUndo}
        className="mt-3 w-full rounded-lg border border-white/20 py-2 text-sm font-bold">
        ↶ 撤销上一球
      </button>

      {/* 实时 timeline:每一分谁得的 + 原因 + 比分 */}
      <div className="mt-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-white/40">
          Timeline · {events.length} 分
        </div>
        {events.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-white/5 py-6 text-center text-xs text-white/40">
            还没有得分,点上方原因按钮开始记分
          </div>
        ) : (
          <div className="flex max-h-72 flex-col-reverse gap-1 overflow-y-auto">
            {events.map((e, i) => {
              const isA = e.side === "a";
              return (
                <div key={e.id} className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-1.5 text-sm">
                  <span className="w-6 text-center text-xs text-white/30">{i + 1}</span>
                  <span className="font-bold" style={{ color: isA ? "#FF2D2D" : "#4DA3FF" }}>
                    {isA ? active.side_a : active.side_b}
                  </span>
                  <span className="text-xs text-white/50">{label(e.reason)}</span>
                  <span className="ml-auto tabular-nums font-black italic">
                    {e.score_a}:{e.score_b}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
