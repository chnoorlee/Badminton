"use client";

import { useState } from "react";
import { Plus, Check } from "lucide-react";
import { GlassPanel, CardHead } from "@/components/ui/glass-panel";

/* ── Mini match card data ── */

interface MiniMatch {
  id: string;
  time: string;
  title: string;
  flags: string;
  highlight: boolean;
  defaultReminder: boolean;
}

const MATCHES: MiniMatch[] = [
  { id: "m1", time: "今晚", title: "苏迪曼杯决赛", flags: "中国 vs 丹麦", highlight: true, defaultReminder: true },
  { id: "m2", time: "明天", title: "业余联赛报名", flags: "截止日", highlight: false, defaultReminder: false },
  { id: "m3", time: "6月3日", title: "印尼公开赛", flags: "印尼 开赛", highlight: false, defaultReminder: false },
  { id: "m4", time: "6月7日", title: "印尼公开赛", flags: "印尼 决赛", highlight: false, defaultReminder: false },
];

function IconGlobe({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
      <path d="M2 12h20" />
    </svg>
  );
}

function IconBell({ active }: { active: boolean }) {
  return active ? (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 2a6 6 0 0 0-6 6c0 5-3 7-3 7h18s-3-2-3-7a6 6 0 0 0-6-6zM9.17 20a3.2 3.2 0 0 0 5.66 0H9.17z" />
    </svg>
  ) : (
    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

/* ── Main card ── */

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
        {/* Emotional tagline + countdown */}
        <div className="flex items-start justify-between mb-1">
          <span className="text-[13px] font-extrabold tracking-wide text-[var(--txt)] drop-shadow-[0_0_12px_rgba(34,224,161,.25)]">
            今晚这场，别错过
          </span>
          <span className="rounded-full bg-white/8 px-2 py-[2px] text-[8.5px] text-[var(--txt-faint)]">
            苏迪曼杯决赛 · 今晚 20:00
          </span>
        </div>

        {/* Main matchup — avatars facing each other */}
        <div className="flex items-center justify-between px-2">
          {/* Player A — 安赛龙 */}
          <div className="flex flex-col items-center gap-0.5 flex-1">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/viktor-axelsen.jpg"
                alt="安赛龙"
                className="h-14 w-14 rounded-full object-cover border-2 border-white"
                style={{ boxShadow: "0 0 18px rgba(255,255,255,.1)", objectPosition: "center 0%" }}
              />
              <button
                onClick={() => toggleFollow("axelsen")}
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center justify-center rounded-full transition-colors"
                style={{
                  width: 20,
                  height: 20,
                  background: following.axelsen ? "var(--accent)" : "white",
                }}
              >
                {following.axelsen
                  ? <Check size={12} strokeWidth={3} color="white" />
                  : <Plus size={12} strokeWidth={3} color="#111" />}
              </button>
            </div>
            <div className="text-center leading-tight mt-1">
              <div className="text-[11px] font-bold text-[var(--txt)]">安赛龙</div>
              <div className="text-[7.5px] text-[var(--txt-faint)]">丹麦 · 世界第1</div>
            </div>
          </div>

          {/* VS badge */}
          <div className="flex flex-col items-center shrink-0 px-1">
            <div
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{
                background: "linear-gradient(135deg, rgba(255,255,255,.12), rgba(255,255,255,.04))",
                boxShadow: "0 0 20px rgba(255,255,255,.08)",
              }}
            >
              <span className="text-[10px] font-black text-[var(--txt)]">VS</span>
            </div>
          </div>

          {/* Player B — 石宇奇 */}
          <div className="flex flex-col items-center gap-0.5 flex-1">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/shi-yuqi.jpg"
                alt="石宇奇"
                className="h-14 w-14 rounded-full object-cover object-top border-2 border-white"
                style={{ boxShadow: "0 0 18px rgba(34,224,161,.25)" }}
              />
              <button
                onClick={() => toggleFollow("shiyuqi")}
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center justify-center rounded-full transition-colors"
                style={{
                  width: 20,
                  height: 20,
                  background: following.shiyuqi ? "var(--accent)" : "white",
                }}
              >
                {following.shiyuqi
                  ? <Check size={12} strokeWidth={3} color="white" />
                  : <Plus size={12} strokeWidth={3} color="#111" />}
              </button>
            </div>
            <div className="text-center leading-tight mt-1">
              <div className="text-[11px] font-bold text-[var(--accent)]">石宇奇</div>
              <div className="text-[7.5px] text-[var(--txt-faint)]">中国 · 世界第2</div>
            </div>
          </div>
        </div>

        {/* H2H — 石宇奇领先 */}
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <span className="text-[8.5px] font-semibold text-white/40">安赛龙</span>
          {["w","w","l","w","l"].map((r, i) => (
            <span
              key={i}
              className={`inline-block h-[7px] w-[7px] rounded-full ${r === "w" ? "bg-[var(--accent)]" : "bg-white/25"}`}
            />
          ))}
          <span className="text-[8.5px] font-semibold text-white/40">石宇奇</span>
          <span className="text-[9px] font-bold text-[var(--accent)] ml-0.5">石宇奇 3–2 领先</span>
        </div>

        {/* Action buttons — primary CTA driven by match status */}
        <div className="flex gap-1.5 mt-1">
          <button
            className={primary === "remind"
              ? "flex-1 h-[26px] rounded-[10px] text-[10px] font-semibold text-[#06241a]"
              : "flex-1 h-[26px] rounded-[10px] border border-[var(--line)] bg-white/5 text-[10px] font-medium text-[var(--txt-dim)]"}
            style={primary === "remind" ? { background: "var(--accent)" } : undefined}
          >
            开赛提醒我
          </button>
          <button
            className={primary === "live"
              ? "flex-1 h-[26px] rounded-[10px] text-[10px] font-semibold text-[#06241a]"
              : "flex-1 h-[26px] rounded-[10px] border border-[var(--line)] bg-white/5 text-[10px] font-medium text-[var(--txt-dim)]"}
            style={primary === "live" ? { background: "var(--accent)" } : undefined}
          >
            看直播
          </button>
        </div>

        {/* Hairline separator */}
        <div className="mt-1 border-t border-white/[0.06]" />

        {/* Second match — mini showdown card */}
        <div className="mt-1 rounded-[12px] bg-[var(--glass-inner)] px-3 py-1 relative">
          <div className="absolute top-0 left-2 -translate-y-1/2 flex items-center gap-1">
            <span className="rounded-[3px] bg-white/10 px-1.5 py-[2px] text-[8px] font-bold text-[var(--txt)]">明日赛事</span>
            <button
              onClick={() => toggle("tomorrow")}
              className="flex items-center transition-colors"
              style={{ color: reminders["tomorrow"] ? "var(--accent)" : "var(--txt-faint)" }}
            >
              <IconBell active={reminders["tomorrow"]} />
            </button>
          </div>
          <div className="flex items-center gap-2 pt-2.5">
            {/* Player A */}
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/an-se-young.png"
                  alt="安洗莹"
                  className="h-8 w-8 rounded-full object-cover border-2 border-white"
                />
                <button
                  onClick={() => toggleFollow("anseyoung")}
                  className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 flex items-center justify-center rounded-full transition-colors"
                  style={{
                    width: 14,
                    height: 14,
                    background: following.anseyoung ? "var(--accent)" : "white",
                  }}
                >
                  {following.anseyoung
                    ? <Check size={8} strokeWidth={3} color="white" />
                    : <Plus size={8} strokeWidth={3} color="#111" />}
                </button>
              </div>
              <div className="min-w-0">
                <div className="text-[10.5px] font-bold text-[var(--accent)] truncate">安洗莹</div>
                <div className="flex items-center gap-0.5 text-[8px] text-[var(--txt-faint)]">
                  <IconGlobe className="h-2.5 w-2.5 opacity-60" />韩国 · 世界第1
                </div>
              </div>
            </div>

            {/* Mini VS */}
            <div className="shrink-0 flex flex-col items-center">
              <span className="text-[8px] font-black text-[var(--txt-faint)]">VS</span>
              <span className="text-[7.5px] text-[var(--accent)] font-semibold">近3战全胜</span>
            </div>

            {/* Player B */}
            <div className="flex items-center gap-1.5 flex-1 min-w-0 justify-end">
              <div className="min-w-0 text-right">
                <div className="text-[10.5px] font-bold text-[var(--gold)] truncate">山口茜</div>
                <div className="flex items-center justify-end gap-0.5 text-[8px] text-[var(--txt-faint)]">
                  日本 · 世界第3<IconGlobe className="h-2.5 w-2.5 opacity-60" />
                </div>
              </div>
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/yamaguchi_akane.jpg"
                  alt="山口茜"
                  className="h-8 w-8 rounded-full object-cover border-2 border-white"
                />
                <button
                  onClick={() => toggleFollow("yamaguchi")}
                  className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 flex items-center justify-center rounded-full transition-colors"
                  style={{
                    width: 14,
                    height: 14,
                    background: following.yamaguchi ? "var(--accent)" : "white",
                  }}
                >
                  {following.yamaguchi
                    ? <Check size={8} strokeWidth={3} color="white" />
                    : <Plus size={8} strokeWidth={3} color="#111" />}
                </button>
              </div>
            </div>
          </div>
          <div className="mt-1 text-center text-[8.5px] text-[var(--txt-faint)]">苏迪曼杯 女单 · 明天 14:00</div>
        </div>

        {/* Key insight */}
        <div className="rounded-[10px] bg-[var(--glass-inner)] px-2 py-0.5 flex items-center gap-1.5">
          <span className="shrink-0 rounded-[3px] bg-white/10 px-1.5 py-[2px] text-[8px] font-bold text-[var(--txt)]">看点</span>
          <span className="text-[9px] text-[var(--txt-dim)] truncate">安赛龙带伤出战，石宇奇手感正热</span>
        </div>
      </GlassPanel>
      <GlassPanel className="stagger-2">
        <div className="flex gap-1.5">
          {MATCHES.map((match) => {
            const bellOn = reminders[match.id];
            const hl = match.highlight;

            return (
              <button
                key={match.id}
                onClick={() => toggle(match.id)}
                className="
                  flex-1 min-w-0 rounded-xl px-1.5 py-2.5
                  flex flex-col items-center gap-1
                  transition-all active:scale-[0.97]
                "
                style={{
                  background: hl
                    ? "var(--accent)"
                    : "rgba(255,255,255,0.04)",
                  boxShadow: hl
                    ? "0 0 22px var(--accent-glow)"
                    : "inset 0 0 0 1px var(--line)",
                }}
              >
                <span
                  className="text-[9px] font-semibold tracking-wide"
                  style={{ color: hl ? "#06241a" : "var(--txt-faint)" }}
                >
                  {match.time}
                </span>
                <span
                  className="text-[10px] font-bold leading-tight text-center"
                  style={{ color: hl ? "#06241a" : "var(--txt)" }}
                >
                  {match.title}
                </span>
                <span
                  className="text-[9px]"
                  style={{ color: hl ? "rgba(6,36,26,0.65)" : "var(--txt-dim)" }}
                >
                  {match.flags}
                </span>
                <IconBell active={bellOn} />
              </button>
            );
          })}
        </div>
      </GlassPanel>
    </section>
  );
}
