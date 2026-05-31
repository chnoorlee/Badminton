"use client";

import { useEffect, useRef, useState } from "react";
import { List } from "lucide-react";
import { CardHead } from "@/components/ui/glass-panel";

/* ===== 侧视图关键帧(viewBox 320x212, 地面 y=188, 网 x=160, 你在右侧后场) ===== */
type KF = { p: number; x: number; y: number };

/* 球:左(对方)来球下落 → 右侧最高点击球 → 高远球大弧线回到左侧后场 */
const BALL_KF: KF[] = [
  { p: 0.0, x: 36, y: 56 },
  { p: 0.2, x: 110, y: 84 },
  { p: 0.4, x: 188, y: 110 },
  { p: 0.5, x: 225, y: 118 }, // 击球点
  { p: 0.66, x: 196, y: 84 },
  { p: 0.82, x: 165, y: 62 }, // 过网
  { p: 1.0, x: 130, y: 46 }, // 过网后最高点 · 终点(停在这)
];
/* 拍头:引拍(右后下) → 上挥至击球点 → 随挥下收 */
const RACK_KF: KF[] = [
  { p: 0.0, x: 262, y: 152 },
  { p: 0.3, x: 256, y: 128 },
  { p: 0.5, x: 225, y: 118 }, // 与球相遇
  { p: 0.66, x: 203, y: 134 },
  { p: 0.82, x: 191, y: 160 },
  { p: 1.0, x: 191, y: 162 },
];
const HIT_P = 0.5;
const SEGS = [
  { a: 0.0, b: 0.5, kf: BALL_KF, el: "trIn" }, // 来球
  { a: 0.5, b: 1.0, kf: BALL_KF, el: "trOut" }, // 高远球
  { a: 0.0, b: 1.0, kf: RACK_KF, el: "trRack" }, // 拍头
];
const PHASES = [
  { a: 0.0, t: "来球下落 · 侧身后退引拍" },
  { a: 0.3, t: "抬肘举拍 · 对准最高点" },
  { a: 0.5, t: "最高击球点 · 鞭打发力" },
  { a: 0.62, t: "球过网 · 高远上升" },
  { a: 0.85, t: "升至最高点 · 又高又远" },
];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
function posAt(kf: KF[], p: number) {
  if (p <= kf[0].p) return { x: kf[0].x, y: kf[0].y };
  for (let i = 0; i < kf.length - 1; i++) {
    const A = kf[i], B = kf[i + 1];
    if (p <= B.p) {
      const t = (p - A.p) / ((B.p - A.p) || 1);
      return { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
    }
  }
  const L = kf[kf.length - 1];
  return { x: L.x, y: L.y };
}

export function CoachingAlter({ onBack }: { onBack?: () => void }) {
  const root = useRef<HTMLElement>(null);

  /* —— 标签页:点切换,不接管手势(横滑留给外层主轮播) —— */
  const TABS = ["动作时机", "动作要领"];
  const [tab, setTab] = useState(0);

  /* —— 侧视图动画:来球 → 击球点(停顿+高亮) → 高远球 + 拍头轨迹 —— */
  useEffect(() => {
    const r = root.current;
    if (!r) return;
    const $ = (id: string) =>
      r.querySelector<SVGElement | HTMLInputElement | HTMLElement>("#" + id);

    function segPoints(seg: (typeof SEGS)[number], p: number) {
      const f = clamp((p - seg.a) / (seg.b - seg.a), 0, 1);
      if (f <= 0) return "";
      const end = seg.a + (seg.b - seg.a) * f, N = 22, pts: string[] = [];
      for (let i = 0; i <= N; i++) {
        const pp = seg.a + (end - seg.a) * (i / N);
        const q = posAt(seg.kf, pp);
        pts.push(q.x.toFixed(1) + "," + q.y.toFixed(1));
      }
      return pts.join(" ");
    }
    function render(p: number) {
      SEGS.forEach((s) => $(s.el)?.setAttribute("points", segPoints(s, p)));
      const b = posAt(BALL_KF, p), k = posAt(RACK_KF, p);
      $("dotBall")?.setAttribute("transform", `translate(${b.x},${b.y})`);
      $("dotRack")?.setAttribute("transform", `translate(${k.x},${k.y})`);
      // 击球点高亮:临近击球瞬间放大发光
      const hot = p >= HIT_P - 0.012 && p <= HIT_P + 0.06;
      const glow = $("hitGlow");
      if (glow) {
        glow.setAttribute("r", hot ? "17" : "0");
        glow.setAttribute("opacity", hot ? "0.9" : "0");
      }
      $("hitMark")?.setAttribute("opacity", hot ? "1" : "0.72");
      let ph = PHASES[0];
      for (const q of PHASES) if (p >= q.a) ph = q;
      const pt = $("phaseTxt");
      if (pt) pt.textContent = ph.t;
      const sk = $("seek") as HTMLInputElement | null;
      if (sk) sk.value = String(Math.round(p * 1000));
    }

    let p = 0, playing = false, speed = 1, last = 0, raf = 0;
    let dwellDone = false, dwellEnd = 0;
    const BASE = 5200, DWELL = 650;
    const playBtn = $("playBtn"), speedBtn = $("speedBtn");
    function loop(ts: number) {
      if (!playing) return;
      if (!last) last = ts;
      const dt = ts - last;
      last = ts;
      // 到击球点:停顿一下,突出最高击球点
      if (!dwellDone && p >= HIT_P) {
        dwellDone = true;
        p = HIT_P;
        dwellEnd = ts + DWELL;
        render(p);
        raf = requestAnimationFrame(loop);
        return;
      }
      if (dwellEnd) {
        if (ts < dwellEnd) {
          render(p);
          raf = requestAnimationFrame(loop);
          return;
        }
        dwellEnd = 0;
        last = ts;
      }
      p += dt / (BASE / speed);
      if (p >= 1) {
        p = 1;
        playing = false;
        if (playBtn) playBtn.textContent = "↻";
        render(p);
        return;
      }
      render(p);
      raf = requestAnimationFrame(loop);
    }
    function play() {
      if (p >= 1) {
        p = 0;
        dwellDone = false;
        dwellEnd = 0;
      }
      playing = true;
      last = 0;
      if (playBtn) playBtn.textContent = "❚❚";
      raf = requestAnimationFrame(loop);
    }
    function pause() {
      playing = false;
      if (playBtn) playBtn.textContent = "▶";
    }
    if (playBtn) playBtn.onclick = () => (playing ? pause() : play());
    const resetBtn = $("resetBtn");
    if (resetBtn)
      resetBtn.onclick = () => {
        pause();
        p = 0;
        dwellDone = false;
        dwellEnd = 0;
        render(0);
      };
    if (speedBtn)
      speedBtn.onclick = () => {
        speed = speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1;
        speedBtn.textContent = speed + "×";
      };
    const seek = $("seek") as HTMLInputElement | null;
    if (seek)
      seek.oninput = (e) => {
        pause();
        p = Number((e.target as HTMLInputElement).value) / 1000;
        dwellDone = p >= HIT_P;
        dwellEnd = 0;
        render(p);
      };
    render(0);
    return () => {
      playing = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={root} className="clear-demo flex h-full flex-col overflow-hidden">
      <style>{CSS_TEXT}</style>

      <CardHead title="基础拍法：正手高远" subtitle="后场起高 · 防守与过渡的根基" />
      <div className="chips">
        <span className="chip">难度 <span className="star">★★☆☆☆</span></span>
        <span className="chip">技术 <b>基础型</b></span>
        <span className="chip">关键词 <b>最高点 · 鞭打</b></span>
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
          {/* ===== 页 1 · 动作时机 ===== */}
          <div className={tab === 0 ? "panel on" : "panel"}>
            <div className="sub-h">
              <span className="dot" />
              <h3>动作时机 · 击球点</h3>
              {onBack && (
                <button type="button" className="backmini" aria-label="返回教学一览" onClick={onBack}>
                  <List />
                  索引
                </button>
              )}
              <span className="note">侧视 · 球路+拍头</span>
            </div>
            <div className="phasebar">
              <span className="pi">阶段</span>
              <span className="ph" id="phaseTxt">来球下落 · 侧身后退引拍</span>
            </div>
            <div className="sideview">
              <svg className="board" viewBox="0 0 320 212" id="board">
                {/* 地面 + 底线 */}
                <line x1="20" y1="188" x2="300" y2="188" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" />
                <line x1="32" y1="188" x2="32" y2="180" stroke="rgba(255,255,255,.4)" strokeWidth="1.2" />
                <line x1="288" y1="188" x2="288" y2="180" stroke="rgba(255,255,255,.4)" strokeWidth="1.2" />
                {/* 网 */}
                <line x1="160" y1="150" x2="160" y2="188" stroke="#fff" strokeWidth="1.4" strokeDasharray="2 3" opacity=".55" />
                <rect x="157" y="148" width="6" height="3" fill="#fff" opacity=".85" />
                {/* 半场标注 */}
                <text x="74" y="205" textAnchor="middle" fill="rgba(143,192,255,.7)" fontSize="9" letterSpacing="1">对方半场</text>
                <text x="236" y="205" textAnchor="middle" fill="rgba(34,224,161,.85)" fontSize="9" letterSpacing="1">我方半场 · 你</text>
                {/* 轨迹 */}
                <polyline id="trIn" fill="none" stroke="#8fc0ff" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" opacity=".85" />
                <polyline id="trRack" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="1 4" strokeLinecap="round" opacity=".8" />
                <polyline id="trOut" fill="none" stroke="#22e0a1" strokeWidth="3.2" strokeLinecap="round" />
                {/* 轨迹小标注 */}
                <text x="74" y="74" fill="rgba(143,192,255,.7)" fontSize="8">来球</text>
                <text x="118" y="44" fill="rgba(34,224,161,.85)" fontSize="8.5" fontWeight="700">高远球</text>
                <text x="250" y="146" fill="rgba(167,139,250,.85)" fontSize="8">拍头</text>
                {/* 站位标记 + 伸展到最高击球点的参考虚线(替代火柴人) */}
                <line x1="225" y1="186" x2="225" y2="129" stroke="rgba(207,227,216,.22)" strokeWidth="1.4" strokeDasharray="3 4" />
                <path d="M218 187 L232 187 L225 179 Z" fill="rgba(207,227,216,.4)" />
                {/* 击球点高亮 */}
                <g id="hitMark" opacity="0.72">
                  <circle id="hitGlow" cx="225" cy="118" r="0" fill="none" stroke="#ffcf4a" strokeWidth="2" opacity="0" />
                  <circle cx="225" cy="118" r="10" fill="rgba(255,207,74,.14)" stroke="#ffcf4a" strokeWidth="1.6" />
                  <line x1="214" y1="118" x2="236" y2="118" stroke="#ffcf4a" strokeWidth="1" opacity=".6" />
                  <line x1="225" y1="107" x2="225" y2="129" stroke="#ffcf4a" strokeWidth="1" opacity=".6" />
                  <text x="225" y="100" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffcf4a">★ 击球点</text>
                </g>
                {/* 运动点 */}
                <g id="dotRack"><circle r="4" fill="#a78bfa" /></g>
                <g id="dotBall"><circle r="6.5" fill="rgba(255,255,255,.22)" /><circle r="3.4" fill="#fff" stroke="#dbe6f3" strokeWidth="1.3" /></g>
              </svg>
            </div>
            <div className="controls">
              <button className="pbtn" id="playBtn" type="button" aria-label="播放">▶</button>
              <button className="sbtn" id="resetBtn" type="button" aria-label="重播">↺</button>
              <input className="seek" id="seek" type="range" min={0} max={1000} defaultValue={0} aria-label="进度" />
              <button className="speed" id="speedBtn" type="button">1×</button>
            </div>
            <div className="tip">
              <b>击球点是关键:</b> 在身体右前上方的<b>最高点</b>击球——动画在此处特意<b>停顿高亮</b>。早了发不上力、晚了下压不够，盯住这个点反复体会。
            </div>
          </div>

          {/* ===== 页 2 · 动作要领 ===== */}
          <div className={tab === 1 ? "panel on" : "panel"}>
            <div className="sub-h">
              <span className="dot" />
              <h3>动作要领 · 分步拆解</h3>
              {onBack && (
                <button type="button" className="backmini" aria-label="返回教学一览" onClick={onBack}>
                  <List />
                  索引
                </button>
              )}
              <span className="note">哔哩哔哩教学</span>
            </div>
            <div className="video">
              <iframe
                className="vframe"
                src="https://player.bilibili.com/player.html?bvid=BV1MSVV6WEDm&page=1&autoplay=0&danmaku=0&high_quality=1"
                title="高远球分步教学"
                loading="lazy"
                allowFullScreen
              />
            </div>
            <a
              className="vlink"
              href="https://www.bilibili.com/video/BV1MSVV6WEDm"
              target="_blank"
              rel="noreferrer noopener"
            >
              在哔哩哔哩打开 ›
            </a>

            <div className="ptitle">要领速记</div>
            <div className="points">
              <div className="pt"><span className="pn">1</span><div><b>架拍</b>:侧身后退,非持拍手指向来球,持拍手举到耳侧。</div></div>
              <div className="pt"><span className="pn">2</span><div><b>蹬转</b>:蹬地转髋、以腰带肩带肘,发力链由下而上。</div></div>
              <div className="pt"><span className="pn">3</span><div><b>击球</b>:身体右前上方<b>最高点</b>击球,小臂内旋 + 手腕闪动。</div></div>
              <div className="pt"><span className="pn">4</span><div><b>收拍</b>:拍顺惯性下收至体前,立刻回到中心位。</div></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ===== 作用域样式(限定在 .clear-demo,与 coaching-card 同格式) ===== */
const CSS_TEXT = `
.clear-demo{
  --move:#22e0a1;--gold:#ffcf4a;
  --ink:#f3f8f4;--dim:rgba(231,243,236,.66);--faint:rgba(231,243,236,.42);
  --line:rgba(255,255,255,.16);--card-2:rgba(255,255,255,0.06);
  touch-action:pan-x pan-y;overscroll-behavior:contain;
  background:var(--glass);border:1px solid var(--line);border-radius:16px;padding:14px;
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  box-shadow:inset 0 8px 30px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.06);
}
.clear-demo .backmini{display:inline-flex;align-items:center;gap:2px;margin-left:auto;padding:3px 8px 3px 5px;border:1px solid rgba(34,224,161,.4);border-radius:7px;background:rgba(34,224,161,.12);color:var(--move);font-size:10.5px;font-weight:700;letter-spacing:.5px;cursor:pointer;flex:0 0 auto;transition:background .15s,transform .1s;}
.clear-demo .backmini:hover{background:rgba(34,224,161,.2);}
.clear-demo .backmini:active{transform:scale(.94);}
.clear-demo .backmini svg{width:14px;height:14px;}
.clear-demo .chips{display:flex;flex-wrap:wrap;align-items:center;margin:2px 2px 14px;}
.clear-demo .chip{font-size:11px;color:var(--dim);}
.clear-demo .chip + .chip{margin-left:11px;padding-left:11px;border-left:1px solid var(--line);}
.clear-demo .chip b{color:var(--ink);font-weight:700;}
.clear-demo .chip .star{color:var(--gold);}
.clear-demo .folder{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;}
.clear-demo .tabs{display:flex;gap:6px;margin-bottom:12px;}
.clear-demo .tab{flex:1;min-width:0;padding:8px 4px;font-size:12px;font-weight:700;line-height:1.1;text-align:center;color:var(--dim);background:rgba(255,255,255,0.05);border:1px solid var(--line);border-radius:10px;cursor:pointer;transition:color .18s,background .18s,border-color .18s;}
.clear-demo .tab.on{color:#06241a;background:var(--move);border-color:var(--move);}
.clear-demo .panels{flex:1 1 auto;min-height:0;overflow-y:auto;}
.clear-demo .panel{display:none;}
.clear-demo .panel.on{display:block;animation:fadeInUp .3s ease-out both;}
.clear-demo .sub-h{display:flex;align-items:center;gap:8px;margin-bottom:12px;}
.clear-demo .sub-h .dot{width:6px;height:6px;border-radius:50%;background:var(--move);box-shadow:0 0 8px var(--move);}
.clear-demo .sub-h h3{font-size:13px;font-weight:800;letter-spacing:.5px;color:var(--ink);}
.clear-demo .sub-h .note{display:none;}
.clear-demo .phasebar{display:flex;align-items:center;gap:6px;min-height:30px;margin-bottom:8px;flex-wrap:wrap;}
.clear-demo .phasebar .pi{font-size:10px;color:var(--faint);border:1px solid var(--line);border-radius:5px;padding:2px 5px;flex:0 0 auto;}
.clear-demo .phasebar .ph{font-size:12px;font-weight:700;color:var(--move);line-height:1.25;transition:.2s;}
.clear-demo .sideview{position:relative;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#0d3528,#0a2a20);border:1px solid var(--line);}
.clear-demo svg.board{display:block;width:100%;height:auto;}
.clear-demo .controls{display:flex;align-items:center;gap:10px;margin-top:13px;}
.clear-demo .pbtn{width:42px;height:42px;border-radius:50%;border:none;background:var(--move);color:#062019;font-size:17px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:.15s;flex:0 0 auto;}
.clear-demo .pbtn:active{transform:scale(.92);}
.clear-demo .sbtn{width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--card-2);color:var(--ink);font-size:16px;cursor:pointer;flex:0 0 auto;}
.clear-demo .sbtn:active{background:#0e1813;}
.clear-demo .seek{flex:1;-webkit-appearance:none;appearance:none;height:5px;border-radius:4px;background:rgba(255,255,255,.14);outline:none;cursor:pointer;touch-action:none;}
.clear-demo .seek::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border-radius:50%;background:var(--move);box-shadow:0 0 0 4px rgba(34,224,161,.18);cursor:pointer;}
.clear-demo .seek::-moz-range-thumb{width:15px;height:15px;border:none;border-radius:50%;background:var(--move);cursor:pointer;}
.clear-demo .speed{flex:0 0 auto;font-size:12px;font-weight:700;color:var(--move);background:var(--card-2);border:1px solid var(--line);border-radius:9px;padding:8px 10px;cursor:pointer;min-width:42px;text-align:center;}
.clear-demo .tip{font-size:11.5px;color:var(--dim);line-height:1.6;margin-top:12px;background:var(--card-2);border-radius:10px;padding:10px 12px;}
.clear-demo .tip b{color:var(--ink);}
.clear-demo .tip b:first-child{color:var(--gold);}
.clear-demo .video{position:relative;width:100%;padding-top:56.25%;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#000;}
.clear-demo .vframe{position:absolute;inset:0;width:100%;height:100%;border:0;}
.clear-demo .vlink{display:inline-block;margin-top:10px;font-size:12px;font-weight:700;color:var(--move);}
.clear-demo .ptitle{margin-top:16px;margin-bottom:9px;font-size:12px;font-weight:700;color:var(--move);}
.clear-demo .points{display:flex;flex-direction:column;gap:9px;}
.clear-demo .points .pt{display:flex;gap:9px;align-items:flex-start;font-size:12px;color:var(--dim);line-height:1.5;}
.clear-demo .points .pn{flex:0 0 20px;width:20px;height:20px;border-radius:50%;background:rgba(34,224,161,.16);color:var(--move);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px;}
.clear-demo .points .pt b{color:var(--ink);font-weight:700;}
`;
