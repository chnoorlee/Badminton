import Link from "next/link";
import { MapPin, Maximize2 } from "lucide-react";
import { courts, bestValueCourtId } from "@/lib/courts";
import {
  USER,
  VERTICALS,
  HORIZONTALS,
  courtPoint,
  streetRoute,
  toPathString,
} from "@/lib/map-geo";

// 以「你的位置」为中心裁切出的取景框（与大地图同一套坐标）
const VB = { x: 42, y: 216, w: 286, h: 165 };

export function MiniMap() {
  const kingId = bestValueCourtId();
  const routePts = streetRoute(courtPoint("feiniao")); // 默认展示到最近一家的折线
  const routeD = toPathString(routePts);

  // 取景框内的球馆（裁掉太靠上的两家）
  const visible = courts.filter((c) => {
    const p = courtPoint(c);
    return (
      p.x > VB.x - 2 &&
      p.x < VB.x + VB.w + 2 &&
      p.y > 230 &&
      p.y < VB.y + VB.h + 2
    );
  });

  return (
    <Link
      href="/map"
      className="relative block w-full aspect-[286/165] overflow-hidden rounded-[16px] border border-[var(--line)] bg-[#070f0b] shadow-[0_8px_30px_rgba(0,0,0,.3)]"
      aria-label="展开附近球馆大地图"
    >
      <svg
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="miniGlow" cx="50%" cy="46%" r="78%">
            <stop offset="0%" stopColor="#163f2d" />
            <stop offset="60%" stopColor="#0c241a" />
            <stop offset="100%" stopColor="#070f0b" />
          </radialGradient>
          <radialGradient id="miniRange" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(34,224,161,0.16)" />
            <stop offset="65%" stopColor="rgba(34,224,161,0.04)" />
            <stop offset="100%" stopColor="rgba(34,224,161,0)" />
          </radialGradient>
        </defs>

        {/* 底图 */}
        <rect
          x={VB.x - 20}
          y={VB.y - 20}
          width={VB.w + 40}
          height={VB.h + 40}
          fill="url(#miniGlow)"
        />

        {/* 街区色块 */}
        <g fill="rgba(255,255,255,0.025)">
          {[
            [58, 228, 40, 30],
            [250, 226, 44, 28],
            [252, 338, 44, 32],
            [58, 340, 40, 30],
          ].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx="7" />
          ))}
        </g>

        {/* 范围光晕 */}
        <circle cx={USER.x} cy={USER.y} r="120" fill="url(#miniRange)" />
        <circle
          cx={USER.x}
          cy={USER.y}
          r="66"
          fill="none"
          stroke="rgba(34,224,161,0.18)"
          strokeWidth="1"
          strokeDasharray="2 8"
        />

        {/* 次干道 */}
        <g stroke="rgba(255,255,255,0.05)" strokeWidth="6" strokeLinecap="round">
          {VERTICALS.map((x) => (
            <line key={`v${x}`} x1={x} y1={VB.y - 10} x2={x} y2={VB.y + VB.h + 10} />
          ))}
          {HORIZONTALS.map((y) => (
            <line key={`h${y}`} x1={VB.x - 10} y1={y} x2={VB.x + VB.w + 10} y2={y} />
          ))}
        </g>

        {/* 主干道 */}
        <g stroke="rgba(255,255,255,0.08)" strokeWidth="9" strokeLinecap="round">
          <line x1={USER.x} y1={VB.y - 10} x2={USER.x} y2={VB.y + VB.h + 10} />
          <line x1={VB.x - 10} y1={USER.y} x2={VB.x + VB.w + 10} y2={USER.y} />
        </g>

        {/* 沿街折线路线 */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={routeD} stroke="rgba(34,224,161,0.30)" strokeWidth="8" />
          <path d={routeD} stroke="var(--accent)" strokeWidth="3.2" />
          <path
            d={routeD}
            stroke="#eafff6"
            strokeWidth="3.2"
            strokeDasharray="0.1 15"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-15.1"
              dur="0.9s"
              repeatCount="indefinite"
            />
          </path>
          {routePts.slice(1, -1).map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3"
              fill="var(--accent)"
              stroke="#06241a"
              strokeWidth="1.4"
            />
          ))}
        </g>

        {/* 价格气泡 */}
        {visible.map((c) => {
          const p = courtPoint(c);
          const isKing = c.id === kingId;
          const w = isKing ? 34 : 30;
          return (
            <g key={c.id} transform={`translate(${p.x} ${p.y})`}>
              <path
                d="M -4 -10 L 4 -10 L 0 -3 Z"
                fill={isKing ? "var(--accent)" : "rgba(7,17,11,0.92)"}
              />
              <rect
                x={-w / 2}
                y={-28}
                width={w}
                height="18"
                rx="9"
                fill={isKing ? "var(--accent)" : "rgba(7,17,11,0.9)"}
                stroke={isKing ? "none" : "rgba(255,255,255,0.18)"}
                strokeWidth="1"
              />
              <text
                x="0"
                y="-18.5"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11"
                fontWeight="800"
                fill={isKing ? "#06241a" : "#f3f8f4"}
              >
                ¥{c.pricePerHour}
              </text>
              <circle
                cx="0"
                cy="0"
                r="4"
                fill={isKing ? "var(--accent)" : "#ffffff"}
                stroke="#06241a"
                strokeWidth="1.6"
              />
            </g>
          );
        })}

        {/* 你的位置 */}
        <circle cx={USER.x} cy={USER.y} r="11" fill="rgba(34,224,161,0.18)">
          <animate attributeName="r" values="11;22;11" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle cx={USER.x} cy={USER.y} r="6" fill="var(--accent)" stroke="#06241a" strokeWidth="2.5" />
      </svg>

      {/* —— 顶部浮层 —— */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.7)] px-2 py-[3px] text-[10px] font-medium text-[var(--txt)] backdrop-blur-[8px]">
          <MapPin size={11} strokeWidth={2.4} className="text-[var(--accent)]" />
          附近球馆 · 实时
        </span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.7)] backdrop-blur-[8px]">
          <Maximize2 size={12} className="text-[var(--accent)]" />
        </span>
      </div>

      {/* —— 底部浮层 —— */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-[rgba(5,15,10,0.94)] via-[rgba(5,15,10,0.45)] to-transparent px-3 pb-2.5 pt-8">
        <div className="min-w-0">
          <div className="text-[12.5px] font-bold text-[var(--txt)]">
            在地图上比 <span className="text-[var(--accent)]">6 家球馆</span> 性价比
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--txt-dim)]">
            含路线规划 · 性价比之王 ¥25/小时
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-bold text-[#06241a]">
          展开
          <span className="text-[12px] leading-none">→</span>
        </span>
      </div>
    </Link>
  );
}
