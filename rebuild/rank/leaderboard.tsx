"use client";

/**
 * 天梯双轨榜:
 *  - 职业 BWF 榜:选手带「金边红底」BWF 标识(用户指定视觉)
 *  - 业余 Elo 榜:自研 Elo(场馆端真实对局结算)
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { rankApi, type RankPlayer } from "./api";

const CATS = [
  { key: "MS", label: "男单" },
  { key: "WS", label: "女单" },
  { key: "MD", label: "男双" },
  { key: "WD", label: "女双" },
  { key: "XD", label: "混双" },
];

/** 金边红底 BWF 徽章 —— 职业选手标识 */
function BwfBadge() {
  return (
    <span
      className="rounded px-1.5 py-0.5 text-[10px] font-black italic tracking-wide"
      style={{ border: "1.5px solid #FFD24A", background: "#E4002B", color: "#FFF" }}
    >
      BWF
    </span>
  );
}

export default function Leaderboard() {
  const [tab, setTab] = useState<"pro" | "amateur">("pro");
  const [cat, setCat] = useState("MS");
  const [pro, setPro] = useState<RankPlayer[]>([]);
  const [amateur, setAmateur] = useState<RankPlayer[]>([]);

  useEffect(() => {
    rankApi.amateur().then(setAmateur).catch(() => {});
  }, []);
  useEffect(() => {
    rankApi.pro(cat).then(setPro).catch(() => {});
  }, [cat]);

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-[#0f0f12] p-5 text-white">
      <Link href="/" className="mb-2 inline-block text-sm text-white/60 hover:text-white">← 返回</Link>
      <h1 className="mb-1 text-2xl font-extrabold italic">🏸 天梯榜</h1>
      <p className="mb-4 text-sm text-white/50">职业用羽联 BWF 世界排名 · 业余用自研 Elo</p>

      {/* tab */}
      <div className="mb-4 flex gap-2">
        {(["pro", "amateur"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className="rounded-lg px-4 py-2 text-sm font-bold"
            style={tab === t
              ? { background: "#FF2D2D", color: "#fff" }
              : { background: "rgba(255,255,255,.06)", color: "rgba(255,255,255,.6)" }}>
            {t === "pro" ? "职业 · BWF" : "业余 · Elo"}
          </button>
        ))}
      </div>

      {tab === "pro" ? (
        <>
          <div className="mb-3 flex gap-2">
            {CATS.map((c) => (
              <button key={c.key} onClick={() => setCat(c.key)}
                className="rounded-full px-3 py-1 text-xs font-bold"
                style={cat === c.key
                  ? { background: "rgba(255,210,74,.18)", color: "#FFD24A", border: "1px solid rgba(255,210,74,.5)" }
                  : { background: "rgba(255,255,255,.05)", color: "rgba(255,255,255,.5)" }}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {pro.map((p) => (
              <div key={p.id}
                className="flex items-center gap-3 rounded-xl p-3"
                style={{
                  border: "1.5px solid #FFD24A",
                  background: "linear-gradient(90deg, rgba(228,0,43,.22), rgba(228,0,43,.06))",
                }}>
                <span className="w-7 text-center text-lg font-black italic" style={{ color: "#FFD24A" }}>
                  {p.bwf_rank}
                </span>
                <BwfBadge />
                <div className="flex-1">
                  <div className="font-bold">{p.name}</div>
                  <div className="text-xs text-white/50">{p.country}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black italic">{p.bwf_points?.toLocaleString()}</div>
                  <div className="text-[10px] text-white/40">积分</div>
                </div>
              </div>
            ))}
            {pro.length === 0 && (
              <div className="py-8 text-center text-sm text-white/40">
                暂无数据 · 跑 bwf_update.py 抓取 BWF 排名
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-2">
          {amateur.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
              <span className="w-7 text-center text-lg font-black italic text-[#FF2D2D]">{i + 1}</span>
              <div className="flex-1">
                <div className="font-bold">{p.name}</div>
                <div className="text-xs text-white/50">
                  {p.match_count} 场 {p.win_count} 胜{p.play_style ? ` · ${p.play_style}` : ""}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-black italic text-[#22e0a1]">{p.elo}</div>
                <div className="text-[10px] text-white/40">Elo</div>
              </div>
            </div>
          ))}
          {amateur.length === 0 && (
            <div className="py-8 text-center text-sm text-white/40">还没有业余选手 · 打几场对局自动上榜</div>
          )}
        </div>
      )}
    </div>
  );
}
