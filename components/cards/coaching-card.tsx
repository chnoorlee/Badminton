"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { CardHead } from "@/components/ui/glass-panel";

/* ===== 关键帧数据(viewBox 240x440, 上=对方 下=我方, net y=220) ===== */
type KF = { p: number; x: number; y: number };
const BALL_KF: KF[] = [
  { p: 0.0, x: 110, y: 170 }, { p: 0.32, x: 165, y: 385 }, { p: 0.44, x: 75, y: 150 },
  { p: 0.62, x: 85, y: 258 }, { p: 0.8, x: 178, y: 108 }, { p: 1.0, x: 178, y: 108 },
];
const ME_KF: KF[] = [
  { p: 0.0, x: 165, y: 384 }, { p: 0.32, x: 165, y: 388 }, { p: 0.44, x: 162, y: 384 },
  { p: 0.6, x: 82, y: 262 }, { p: 0.8, x: 90, y: 250 }, { p: 1.0, x: 90, y: 250 },
];
const OPP_KF: KF[] = [
  { p: 0.0, x: 110, y: 168 }, { p: 0.32, x: 108, y: 150 }, { p: 0.44, x: 78, y: 158 },
  { p: 0.62, x: 90, y: 200 }, { p: 0.8, x: 92, y: 202 }, { p: 1.0, x: 92, y: 202 },
];
const SEGS = [
  { a: 0.0, b: 0.32, kf: BALL_KF, el: "trLift" },
  { a: 0.32, b: 0.44, kf: BALL_KF, el: "trSmash" },
  { a: 0.44, b: 0.62, kf: BALL_KF, el: "trBlock" },
  { a: 0.62, b: 0.8, kf: BALL_KF, el: "trKill" },
  { a: 0.0, b: 0.8, kf: ME_KF, el: "trMe" },
  { a: 0.0, b: 0.8, kf: OPP_KF, el: "trOpp" },
];
const PHASES = [
  { a: 0.0, t: "对手被动起高球" }, { a: 0.32, t: "起跳重杀 · 下压追身" },
  { a: 0.44, t: "杀完 · 斜线冲上网" }, { a: 0.6, t: "抢最高点 · 接管网前" },
  { a: 0.72, t: "网前斜线扑推 · 得分!" },
];

/* ===== 双打 · 左右半场(viewBox 150x196, 网在上) ===== */
type Shot = { a: number; b: number; p1: [number, number]; p2: [number, number]; tr: string | null };
const SHOTS_L: Shot[] = [
  { a: 0.12, b: 0.26, p1: [70, 18], p2: [108, 164], tr: "L_lift" },
  { a: 0.26, b: 0.35, p1: [108, 164], p2: [58, 18], tr: "L_smash" },
  { a: 0.53, b: 0.62, p1: [84, 18], p2: [88, 56], tr: "L_block" },
  { a: 0.62, b: 0.7, p1: [88, 56], p2: [66, 18], tr: "L_kill" },
];
const SHOTS_R: Shot[] = [
  { a: 0.0, b: 0.12, p1: [76, 100], p2: [66, 18], tr: "R_lift" },
  { a: 0.35, b: 0.44, p1: [60, 18], p2: [50, 150], tr: "R_smash" },
  { a: 0.44, b: 0.53, p1: [50, 150], p2: [72, 18], tr: "R_block" },
  { a: 0.7, b: 0.9, p1: [80, 18], p2: [116, 150], tr: "R_kill" },
  { a: 0.9, b: 1.0, p1: [116, 150], p2: [116, 150], tr: null },
];
const AKF: KF[] = [{ p: 0, x: 100, y: 112 }, { p: 0.26, x: 106, y: 158 }, { p: 0.35, x: 104, y: 150 }, { p: 0.62, x: 84, y: 56 }, { p: 0.74, x: 90, y: 52 }, { p: 1, x: 90, y: 52 }];
const BKF: KF[] = [{ p: 0, x: 50, y: 112 }, { p: 0.26, x: 56, y: 114 }, { p: 0.35, x: 66, y: 120 }, { p: 0.53, x: 76, y: 140 }, { p: 0.62, x: 82, y: 160 }, { p: 1, x: 82, y: 162 }];
const CKF: KF[] = [{ p: 0, x: 70, y: 96 }, { p: 0.12, x: 66, y: 102 }, { p: 0.35, x: 58, y: 130 }, { p: 0.44, x: 52, y: 142 }, { p: 0.53, x: 56, y: 128 }, { p: 0.7, x: 62, y: 112 }, { p: 1, x: 64, y: 110 }];
const DKF: KF[] = [{ p: 0, x: 98, y: 96 }, { p: 0.26, x: 98, y: 104 }, { p: 0.44, x: 100, y: 118 }, { p: 0.7, x: 98, y: 112 }, { p: 0.84, x: 110, y: 140 }, { p: 1, x: 112, y: 142 }];
const PTRAILS = [{ el: "L_tA", kf: AKF }, { el: "L_tB", kf: BKF }, { el: "R_tC", kf: CKF }, { el: "R_tD", kf: DKF }];
const DOTS2: [string, KF[]][] = [["L_A", AKF], ["L_B", BKF], ["R_C", CKF], ["R_D", DKF]];
const PHASES2 = [
  { a: 0.0, t: "对方起高球 · 我方左右站位" }, { a: 0.26, t: "我方后场杀斜线" },
  { a: 0.44, t: "对方左右站位挡网" }, { a: 0.53, t: "我方上网 · 搭档补后场" },
  { a: 0.62, t: "网前扑推得分 · 完成轮转" },
];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function posAt(kf: KF[], p: number) {
  if (p <= kf[0].p) return { x: kf[0].x, y: kf[0].y };
  for (let i = 0; i < kf.length - 1; i++) {
    const A = kf[i], B = kf[i + 1];
    if (p <= B.p) { const t = (p - A.p) / ((B.p - A.p) || 1); return { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t }; }
  }
  const L = kf[kf.length - 1]; return { x: L.x, y: L.y };
}

export function CoachingCard({ onBack }: { onBack?: () => void }) {
  const root = useRef<HTMLElement>(null);

  /* —— 文件夹式分页:点标签切换,不接管任何手势(横滑留给外层主轮播) —— */
  const TABS = ["动作分解", "双打跑位", "适用场景"];
  const [tab, setTab] = useState(0);

  /* —— 主动画：杀球上网示意 —— */
  useEffect(() => {
    const r = root.current; if (!r) return;
    const $ = (id: string) => r.querySelector<SVGElement | HTMLInputElement | HTMLElement>("#" + id);
    const stepEls = Array.from(r.querySelectorAll<HTMLElement>("#steps .step"));
    function segPoints(seg: typeof SEGS[number], p: number) {
      const f = clamp((p - seg.a) / (seg.b - seg.a), 0, 1); if (f <= 0) return "";
      const end = seg.a + (seg.b - seg.a) * f, N = 20, pts: string[] = [];
      for (let i = 0; i <= N; i++) { const pp = seg.a + (end - seg.a) * (i / N); const q = posAt(seg.kf, pp); pts.push(q.x.toFixed(1) + "," + q.y.toFixed(1)); }
      return pts.join(" ");
    }
    function render(p: number) {
      SEGS.forEach((s) => $(s.el)?.setAttribute("points", segPoints(s, p)));
      const b = posAt(BALL_KF, p), m = posAt(ME_KF, p), o = posAt(OPP_KF, p);
      $("dotBall")?.setAttribute("transform", `translate(${b.x},${b.y})`);
      $("dotMe")?.setAttribute("transform", `translate(${m.x},${m.y})`);
      $("dotOpp")?.setAttribute("transform", `translate(${o.x},${o.y})`);
      let ph = PHASES[0]; for (const q of PHASES) if (p >= q.a) ph = q;
      const pt = $("phaseTxt"); if (pt) pt.textContent = ph.t;
      let act = 0; stepEls.forEach((el, i) => { if (p >= parseFloat(el.dataset.a || "0")) act = i; });
      stepEls.forEach((el, i) => el.classList.toggle("on", i === act));
      const sk = $("seek") as HTMLInputElement | null; if (sk) sk.value = String(Math.round(p * 1000));
    }
    let p = 0, playing = false, speed = 1, last = 0, raf = 0; const BASE = 6000;
    const playBtn = $("playBtn"), speedBtn = $("speedBtn");
    function loop(ts: number) {
      if (!playing) return; if (!last) last = ts; const dt = ts - last; last = ts; p += dt / (BASE / speed);
      if (p >= 1) { p = 1; playing = false; if (playBtn) playBtn.textContent = "↻"; render(p); return; }
      render(p); raf = requestAnimationFrame(loop);
    }
    function play() { if (p >= 1) p = 0; playing = true; last = 0; if (playBtn) playBtn.textContent = "❚❚"; raf = requestAnimationFrame(loop); }
    function pause() { playing = false; if (playBtn) playBtn.textContent = "▶"; }
    if (playBtn) playBtn.onclick = () => (playing ? pause() : play());
    const resetBtn = $("resetBtn"); if (resetBtn) resetBtn.onclick = () => { pause(); p = 0; render(0); };
    if (speedBtn) speedBtn.onclick = () => { speed = speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1; speedBtn.textContent = speed + "×"; };
    const seek = $("seek") as HTMLInputElement | null; if (seek) seek.oninput = (e) => { pause(); p = Number((e.target as HTMLInputElement).value) / 1000; render(p); };
    stepEls.forEach((el) => (el.onclick = () => { pause(); p = parseFloat(el.dataset.a || "0"); render(p); }));
    render(0);
    return () => { playing = false; cancelAnimationFrame(raf); };
  }, []);

  /* —— 双打跑位：左右半场对比 —— */
  useEffect(() => {
    const r = root.current; if (!r) return;
    const $ = (id: string) => r.querySelector<SVGElement | HTMLInputElement | HTMLElement>("#" + id);
    function trail(kf: KF[], p: number) {
      const f = clamp(p / 0.88, 0, 1); if (f <= 0) return "";
      const end = 0.88 * f, N = 20, pts: string[] = [];
      for (let i = 0; i <= N; i++) { const pp = end * (i / N); const q = posAt(kf, pp); pts.push(q.x.toFixed(1) + "," + q.y.toFixed(1)); }
      return pts.join(" ");
    }
    function drawShots(shots: Shot[], p: number) {
      let ball: { x: number; y: number } | null = null;
      shots.forEach((s) => {
        const f = clamp((p - s.a) / (s.b - s.a), 0, 1);
        if (s.tr) {
          const el = $(s.tr);
          if (f <= 0) el?.setAttribute("points", "");
          else { const cx = lerp(s.p1[0], s.p2[0], f), cy = lerp(s.p1[1], s.p2[1], f); el?.setAttribute("points", `${s.p1[0]},${s.p1[1]} ${cx.toFixed(1)},${cy.toFixed(1)}`); }
        }
        if (p >= s.a && p <= s.b) { const cx = lerp(s.p1[0], s.p2[0], f), cy = lerp(s.p1[1], s.p2[1], f); ball = { x: cx, y: cy }; }
      });
      return ball;
    }
    function showBall(id: string, pos: { x: number; y: number } | null) {
      const g = $(id); if (!g) return;
      if (pos) { g.setAttribute("opacity", "1"); g.setAttribute("transform", `translate(${pos.x.toFixed(1)},${pos.y.toFixed(1)})`); }
      else g.setAttribute("opacity", "0");
    }
    function setT(id: string, q: { x: number; y: number }) { $(id)?.setAttribute("transform", `translate(${q.x.toFixed(1)},${q.y.toFixed(1)})`); }
    function render(p: number) {
      showBall("L_ball", drawShots(SHOTS_L, p));
      showBall("R_ball", drawShots(SHOTS_R, p));
      PTRAILS.forEach((t) => $(t.el)?.setAttribute("points", trail(t.kf, p)));
      DOTS2.forEach((d) => setT(d[0], posAt(d[1], p)));
      let ph = PHASES2[0]; for (const q of PHASES2) if (p >= q.a) ph = q;
      const dp = $("dPhase"); if (dp) dp.textContent = ph.t;
      const sk = $("seek2") as HTMLInputElement | null; if (sk) sk.value = String(Math.round(p * 1000));
    }
    let p = 0, playing = false, speed = 1, last = 0, raf = 0; const BASE = 6400;
    const playBtn = $("playBtn2"), speedBtn = $("speedBtn2");
    function loop(ts: number) {
      if (!playing) return; if (!last) last = ts; const dt = ts - last; last = ts; p += dt / (BASE / speed);
      if (p >= 1) { p = 1; playing = false; if (playBtn) playBtn.textContent = "↻"; render(p); return; }
      render(p); raf = requestAnimationFrame(loop);
    }
    function play() { if (p >= 1) p = 0; playing = true; last = 0; if (playBtn) playBtn.textContent = "❚❚"; raf = requestAnimationFrame(loop); }
    function pause() { playing = false; if (playBtn) playBtn.textContent = "▶"; }
    if (playBtn) playBtn.onclick = () => (playing ? pause() : play());
    const resetBtn = $("resetBtn2"); if (resetBtn) resetBtn.onclick = () => { pause(); p = 0; render(0); };
    if (speedBtn) speedBtn.onclick = () => { speed = speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1; speedBtn.textContent = speed + "×"; };
    const seek = $("seek2") as HTMLInputElement | null; if (seek) seek.oninput = (e) => { pause(); p = Number((e.target as HTMLInputElement).value) / 1000; render(p); };
    render(0);
    return () => { playing = false; cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={root} className="coaching-demo flex h-full flex-col overflow-hidden">
      <style>{CSS_TEXT}</style>

      <CardHead title="基础步法：杀球上网" subtitle="进攻得分的黄金连接 · 单打 / 双打通用" />
      <div className="chips">
        <span className="chip">难度 <span className="star">★★★☆☆</span></span>
        <span className="chip">技术 <b>进攻型</b></span>
        <span className="chip">关键词 <b>下压 · 抢网</b></span>
      </div>

      <div className="folder">
        <div className="tabs" role="tablist">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={i === tab ? "true" : "false"}
              className={i === tab ? "tab on" : "tab"}
              onClick={() => setTab(i)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="panels hide-scrollbar">
          {/* ===== 页 1 · 示意动画 + 动作分解 ===== */}
          <div className={tab === 0 ? "panel on" : "panel"}>
        <div className="sub-h"><span className="dot" /><h3>示意动画 · 动作分解</h3>{onBack && <button type="button" className="backmini" aria-label="返回教学一览" onClick={onBack}><ChevronLeft />BACK</button>}<span className="note">俯视 · 球路+跑动</span></div>
        <div className="combo">
          <div className="anim">
            <div className="phasebar"><span className="pi">阶段</span><span className="ph" id="phaseTxt">对手被动起高球</span></div>
            <div className="boardwrap">
              <svg className="board" viewBox="0 0 240 440" id="board">
                <rect x="30" y="30" width="180" height="380" rx="3" fill="rgba(255,255,255,.015)" />
                <g stroke="rgba(255,255,255,.72)" strokeWidth="1.4" fill="none">
                  <rect x="30" y="30" width="180" height="380" />
                  <line x1="44" y1="30" x2="44" y2="410" /><line x1="196" y1="30" x2="196" y2="410" />
                  <line x1="30" y1="51" x2="210" y2="51" /><line x1="30" y1="389" x2="210" y2="389" />
                  <line x1="30" y1="164" x2="210" y2="164" /><line x1="30" y1="276" x2="210" y2="276" />
                  <line x1="120" y1="30" x2="120" y2="164" /><line x1="120" y1="276" x2="120" y2="410" />
                </g>
                <line x1="30" y1="220" x2="210" y2="220" stroke="#fff" strokeWidth="1.8" strokeDasharray="2 3" opacity=".9" />
                <rect x="26" y="216" width="5" height="8" fill="#fff" opacity=".7" /><rect x="209" y="216" width="5" height="8" fill="#fff" opacity=".7" />
                <text x="34" y="20" fill="rgba(143,192,255,.72)" fontSize="9" letterSpacing="1">对方半场</text>
                <text x="34" y="428" fill="rgba(255,110,90,.85)" fontSize="9" letterSpacing="1">我方半场</text>
                <polyline id="trLift" fill="none" stroke="#8fc0ff" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" opacity=".8" />
                <polyline id="trSmash" fill="none" stroke="#ff5a4f" strokeWidth="3.4" strokeLinecap="round" />
                <polyline id="trBlock" fill="none" stroke="#3b8cff" strokeWidth="2.4" strokeLinecap="round" />
                <polyline id="trKill" fill="none" stroke="#ff8c78" strokeWidth="3.4" strokeLinecap="round" />
                <polyline id="trOpp" fill="none" stroke="#5a9bff" strokeWidth="1.6" strokeDasharray="1 4" strokeLinecap="round" opacity=".55" />
                <polyline id="trMe" fill="none" stroke="#ff5a4f" strokeWidth="2.2" strokeDasharray="5 4" strokeLinecap="round" />
                <g id="dotOpp"><circle r="8.5" fill="rgba(59,140,255,.18)" stroke="#3b8cff" strokeWidth="1.4" /><circle r="3" fill="#3b8cff" /></g>
                <g id="dotMe"><circle r="9.5" fill="rgba(255,90,79,.22)" stroke="#ff5a4f" strokeWidth="1.8" /><circle r="3.4" fill="#ff5a4f" /></g>
                <g id="dotBall"><circle r="7" fill="rgba(255,255,255,.2)" /><circle r="3.4" fill="#fff" stroke="#dbe6f3" strokeWidth="1.4" /></g>
              </svg>
            </div>
          </div>
          <div className="stepper" id="steps">
            <div className="step" data-a="0.00"><div className="n" /><div><div className="t">对手被动起高球到你后场</div><div className="d">机会来了——重心压低、侧身后退，提前架拍准备进攻。</div></div></div>
            <div className="step" data-a="0.32"><div className="n" /><div><div className="t">起跳重杀 · 斜线压追身</div><div className="d">杀得越下压，对手回球质量越差；这里打斜线压向对方左后，把人拉离中路。</div></div></div>
            <div className="step" data-a="0.44"><div className="n" /><div><div className="t">杀完别欣赏 · 斜线冲上网</div><div className="d">沿对角线（右下→左上）启动，趁挡网球还在飞就抢到网前——这是整套战术的胜负手。</div></div></div>
            <div className="step" data-a="0.60"><div className="n" /><div><div className="t">抢最高点接管网前</div><div className="d">在球到网前的同时到位，保持高拍面，别等球往下掉再碰。</div></div></div>
            <div className="step" data-a="0.72"><div className="n" /><div><div className="t">网前斜线扑推空当得分</div><div className="d">对手被拉在左侧网前，反手大角度斜线推向对角空当，一拍结束这一分。</div></div></div>
          </div>
        </div>
        <div className="controls">
          <button className="pbtn" id="playBtn" type="button" aria-label="播放">▶</button>
          <button className="sbtn" id="resetBtn" type="button" aria-label="重播">↺</button>
          <input className="seek" id="seek" type="range" min={0} max={1000} defaultValue={0} aria-label="进度" />
          <button className="speed" id="speedBtn" type="button">1×</button>
        </div>
          </div>

          {/* ===== 页 2 · 双打跑位轮转 ===== */}
          <div className={tab === 1 ? "panel on" : "panel"}>
        <div className="sub-h"><span className="dot" /><h3>双打跑位轮转</h3>{onBack && <button type="button" className="backmini" aria-label="返回教学一览" onClick={onBack}><ChevronLeft />BACK</button>}<span className="note">左右半场对比 · 同一回合</span></div>
        <div className="dpair">
          <div className="dcol">
            <div className="dt"><b style={{ color: "#ff5a4f" }}>我方 · 进攻跑位</b><span>杀球后「左右」切「前后」· 你上网、搭档补后场,前封后攻</span></div>
            <svg viewBox="0 0 150 196" id="boardL">
              <rect x="14" y="16" width="122" height="164" rx="2" fill="rgba(255,255,255,.015)" />
              <g stroke="rgba(255,255,255,.6)" strokeWidth="1.1" fill="none">
                <rect x="14" y="16" width="122" height="164" /><line x1="14" y1="58" x2="136" y2="58" /><line x1="75" y1="58" x2="75" y2="180" />
              </g>
              <line x1="14" y1="16" x2="136" y2="16" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 3" opacity=".85" />
              <text x="75" y="12" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,.45)">网</text>
              <polyline id="L_lift" fill="none" stroke="#8fc0ff" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" opacity=".8" />
              <polyline id="L_smash" fill="none" stroke="#ff5a4f" strokeWidth="3" strokeLinecap="round" />
              <polyline id="L_block" fill="none" stroke="#3b8cff" strokeWidth="2" strokeLinecap="round" />
              <polyline id="L_kill" fill="none" stroke="#ff8c78" strokeWidth="3" strokeLinecap="round" />
              <polyline id="L_tA" fill="none" stroke="#ff5a4f" strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" opacity=".65" />
              <polyline id="L_tB" fill="none" stroke="#ffaf3a" strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" opacity=".6" />
              <g id="L_A"><circle r="8.5" fill="rgba(255,90,79,.24)" stroke="#ff5a4f" strokeWidth="1.9" /></g>
              <g id="L_B"><circle r="8.5" fill="rgba(255,175,58,.2)" stroke="#ffaf3a" strokeWidth="1.9" /></g>
              <g id="L_ball"><circle r="6" fill="rgba(255,255,255,.2)" /><circle r="3" fill="#fff" stroke="#dbe6f3" strokeWidth="1.2" /></g>
            </svg>
          </div>
          <div className="dcol">
            <div className="dt"><b style={{ color: "#3b8cff" }}>对方 · 防守跑位</b><span>始终保持「左右站位」· 平行分守、接杀防反</span></div>
            <svg viewBox="0 0 150 196" id="boardR">
              <rect x="14" y="16" width="122" height="164" rx="2" fill="rgba(255,255,255,.015)" />
              <g stroke="rgba(255,255,255,.6)" strokeWidth="1.1" fill="none">
                <rect x="14" y="16" width="122" height="164" /><line x1="14" y1="58" x2="136" y2="58" /><line x1="75" y1="58" x2="75" y2="180" />
              </g>
              <line x1="14" y1="16" x2="136" y2="16" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 3" opacity=".85" />
              <text x="75" y="12" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,.45)">网</text>
              <polyline id="R_lift" fill="none" stroke="#8fc0ff" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" opacity=".8" />
              <polyline id="R_smash" fill="none" stroke="#ff5a4f" strokeWidth="3" strokeLinecap="round" />
              <polyline id="R_block" fill="none" stroke="#3b8cff" strokeWidth="2" strokeLinecap="round" />
              <polyline id="R_kill" fill="none" stroke="#ff8c78" strokeWidth="3" strokeLinecap="round" />
              <polyline id="R_tC" fill="none" stroke="#3b8cff" strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" opacity=".6" />
              <polyline id="R_tD" fill="none" stroke="#25c9e0" strokeWidth="1.6" strokeDasharray="5 4" strokeLinecap="round" opacity=".6" />
              <g id="R_C"><circle r="8.5" fill="rgba(59,140,255,.2)" stroke="#3b8cff" strokeWidth="1.9" /></g>
              <g id="R_D"><circle r="8.5" fill="rgba(37,201,224,.18)" stroke="#25c9e0" strokeWidth="1.9" /></g>
              <g id="R_ball"><circle r="6" fill="rgba(255,255,255,.2)" /><circle r="3" fill="#fff" stroke="#dbe6f3" strokeWidth="1.2" /></g>
            </svg>
          </div>
        </div>
        <div className="dphase" id="dPhase">对方起高球 · 我方左右站位</div>
        <div className="controls">
          <button className="pbtn" id="playBtn2" type="button" aria-label="播放">▶</button>
          <button className="sbtn" id="resetBtn2" type="button" aria-label="重播">↺</button>
          <input className="seek" id="seek2" type="range" min={0} max={1000} defaultValue={0} aria-label="进度" />
          <button className="speed" id="speedBtn2" type="button">1×</button>
        </div>
          </div>

          {/* ===== 页 3 · 适用场景 ===== */}
          <div className={tab === 2 ? "panel on" : "panel"}>
        <div className="sub-h"><span className="dot" /><h3>适用场景</h3>{onBack && <button type="button" className="backmini" aria-label="返回教学一览" onClick={onBack}><ChevronLeft />BACK</button>}</div>
        <div className="seclbl ok">✓ 什么时候用</div>
        <ul className="lst ok">
          <li>对手<b>起球不到位</b>、被你压住节奏时</li>
          <li>单打主动进攻段，或双打需要发起<b>进攻轮转</b>时</li>
          <li>你的杀球有<b>下压角度</b>、落点能压到人</li>
        </ul>
        <div className="splitline" />
        <div className="seclbl warn">! 注意事项</div>
        <ul className="lst warn">
          <li>杀完<b>别犹豫</b>，慢半拍上网就会被对手平抽反压</li>
          <li>杀球落点优先<b>追身 / 两边底线前</b>，逼出弱挡网</li>
          <li>连续杀上网很<b>耗体能</b>，注意分配并及时回位</li>
        </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ===== 移植自 demo 的组件样式(作用域限定在 .coaching-demo) ===== */
const CSS_TEXT = `
.coaching-demo{
  --me:#ff5a4f;--me-soft:#ff8c78;--opp:#3b8cff;--opp-soft:#8fc0ff;
  --move:#22e0a1;--gold:#ffcf4a;
  --ink:#f3f8f4;--dim:rgba(231,243,236,.66);--faint:rgba(231,243,236,.42);
  --line:rgba(255,255,255,.16);--card-2:rgba(16,52,38,.55);
  /* 横竖都交给原生滚动(浏览器按手势首动方向自动锁单轴); 滚到顶/底不外溢链到祖先 */
  touch-action:pan-x pan-y;overscroll-behavior:contain;
  /* 大卡片:整组内容收进一张玻璃卡 */
  background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:14px;
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  box-shadow:0 10px 34px rgba(0,0,0,.34);
}
.coaching-demo .backmini{display:inline-flex;align-items:center;gap:2px;padding:3px 8px 3px 5px;border:1px solid rgba(34,224,161,.4);border-radius:7px;background:rgba(34,224,161,.12);color:var(--move);font-size:10.5px;font-weight:700;letter-spacing:.5px;cursor:pointer;flex:0 0 auto;transition:background .15s,transform .1s;}
.coaching-demo .backmini:hover{background:rgba(34,224,161,.2);}
.coaching-demo .backmini:active{transform:scale(.94);}
.coaching-demo .backmini svg{width:14px;height:14px;}
.coaching-demo .chips{display:flex;flex-wrap:wrap;align-items:center;margin:2px 2px 14px;}
.coaching-demo .chip{font-size:11px;color:var(--dim);}
.coaching-demo .chip + .chip{margin-left:11px;padding-left:11px;border-left:1px solid var(--line);}
.coaching-demo .chip b{color:var(--ink);font-weight:700;}
.coaching-demo .chip .star{color:var(--gold);}
.coaching-demo .sub-h{display:flex;align-items:center;gap:8px;margin-bottom:12px;}
.coaching-demo .sub-h .dot{width:6px;height:6px;border-radius:50%;background:var(--move);box-shadow:0 0 8px var(--move);}
.coaching-demo .sub-h h3{font-size:13px;font-weight:800;letter-spacing:.5px;color:var(--ink);}
.coaching-demo .sub-h .note{margin-left:auto;font-size:11px;color:var(--faint);}
.coaching-demo .phasebar{display:flex;align-items:center;gap:6px;min-height:34px;margin-bottom:7px;flex-wrap:wrap;}
.coaching-demo .phasebar .pi{font-size:10px;color:var(--faint);border:1px solid var(--line);border-radius:5px;padding:2px 5px;flex:0 0 auto;}
.coaching-demo .phasebar .ph{font-size:12px;font-weight:700;color:var(--move);line-height:1.25;transition:.2s;}
.coaching-demo .boardwrap{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#0d3528,#0a2a20);border:1px solid var(--line);}
.coaching-demo svg.board{display:block;width:100%;height:auto;}
.coaching-demo .controls{display:flex;align-items:center;gap:10px;margin-top:13px;}
.coaching-demo .pbtn{width:42px;height:42px;border-radius:50%;border:none;background:var(--move);color:#062019;font-size:17px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:.15s;flex:0 0 auto;}
.coaching-demo .pbtn:active{transform:scale(.92);}
.coaching-demo .sbtn{width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--card-2);color:var(--ink);font-size:16px;cursor:pointer;flex:0 0 auto;}
.coaching-demo .sbtn:active{background:#0e1813;}
.coaching-demo .seek{flex:1;-webkit-appearance:none;appearance:none;height:5px;border-radius:4px;background:rgba(255,255,255,.14);outline:none;cursor:pointer;touch-action:none;}
.coaching-demo .seek::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border-radius:50%;background:var(--move);box-shadow:0 0 0 4px rgba(34,224,161,.18);cursor:pointer;}
.coaching-demo .seek::-moz-range-thumb{width:15px;height:15px;border:none;border-radius:50%;background:var(--move);cursor:pointer;}
.coaching-demo .speed{flex:0 0 auto;font-size:12px;font-weight:700;color:var(--move);background:var(--card-2);border:1px solid var(--line);border-radius:9px;padding:8px 10px;cursor:pointer;min-width:42px;text-align:center;}
.coaching-demo .combo{display:flex;gap:12px;align-items:stretch;}
.coaching-demo .anim{flex:0 0 150px;min-width:0;}
.coaching-demo .stepper{flex:1;min-width:0;position:relative;counter-reset:s;padding-left:2px;}
.coaching-demo .stepper::before{content:"";position:absolute;left:16px;top:16px;bottom:16px;width:2px;background:rgba(255,255,255,.08);}
.coaching-demo .stepper .step{display:flex;gap:9px;align-items:flex-start;padding:6px 7px;border-radius:9px;cursor:pointer;transition:.18s;position:relative;}
.coaching-demo .stepper .step+.step{margin-top:2px;}
.coaching-demo .stepper .step .n{counter-increment:s;flex:0 0 22px;width:22px;height:22px;border-radius:50%;background:#1a2a23;border:1px solid var(--line);color:var(--dim);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;transition:.18s;z-index:1;}
.coaching-demo .stepper .step .n::before{content:counter(s);}
.coaching-demo .stepper .step .t{font-size:12px;font-weight:700;line-height:1.3;color:var(--dim);}
.coaching-demo .stepper .step .d{font-size:11px;color:var(--faint);line-height:1.45;margin-top:4px;display:none;}
.coaching-demo .stepper .step.on{background:rgba(34,224,161,.10);}
.coaching-demo .stepper .step.on .n{background:var(--move);border-color:var(--move);color:#06241a;}
.coaching-demo .stepper .step.on .t{color:#fff;}
.coaching-demo .stepper .step.on .d{display:block;color:var(--dim);}
.coaching-demo .dpair{display:flex;gap:10px;}
.coaching-demo .dpair .dcol{flex:1;min-width:0;}
.coaching-demo .dcol .dt{display:flex;flex-direction:column;gap:1px;text-align:center;margin-bottom:6px;}
.coaching-demo .dcol .dt b{font-size:12px;font-weight:800;}
.coaching-demo .dcol .dt span{font-size:9.5px;color:var(--dim);line-height:1.4;}
.coaching-demo .dcol svg{display:block;width:100%;height:auto;background:linear-gradient(180deg,#0d3528,#0a2a20);border:1px solid var(--line);border-radius:11px;}
.coaching-demo .dphase{text-align:center;font-size:12px;font-weight:700;color:var(--move);margin:11px 0 0;min-height:16px;}
.coaching-demo .seclbl{font-size:12px;font-weight:700;margin:2px 0 8px;display:flex;align-items:center;gap:6px;}
.coaching-demo .seclbl.ok{color:var(--move);}
.coaching-demo .seclbl.warn{color:var(--gold);}
.coaching-demo ul.lst{list-style:none;}
.coaching-demo ul.lst li{font-size:12px;color:var(--dim);line-height:1.55;padding:5px 0 5px 18px;position:relative;}
.coaching-demo ul.lst li::before{content:"";position:absolute;left:2px;top:11px;width:6px;height:6px;border-radius:50%;}
.coaching-demo ul.ok li::before{background:var(--move);}
.coaching-demo ul.warn li::before{background:var(--gold);}
.coaching-demo ul.lst li b{color:var(--ink);}
.coaching-demo .splitline{height:1px;background:var(--line);margin:14px 0;}
/* 大卡片内:分段标签 + 内容区(三页常驻 DOM,隐藏页 display:none 保证动画引擎正常) */
.coaching-demo .folder{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;}
.coaching-demo .tabs{display:flex;gap:6px;margin-bottom:12px;}
.coaching-demo .tab{flex:1;min-width:0;padding:8px 4px;font-size:12px;font-weight:700;line-height:1.1;text-align:center;color:var(--dim);background:rgba(16,52,38,.5);border:1px solid var(--line);border-radius:10px;cursor:pointer;transition:color .18s,background .18s,border-color .18s;}
.coaching-demo .tab.on{color:#06241a;background:var(--move);border-color:var(--move);}
.coaching-demo .panels{flex:1 1 auto;min-height:0;overflow-y:auto;}
.coaching-demo .panel{display:none;}
.coaching-demo .panel.on{display:block;animation:fadeInUp .3s ease-out both;}
`;
