"use client";

import { type Court } from "@/lib/courts";
import {
  USER,
  courtPoint,
  streetRoute,
  toPathString,
} from "@/lib/map-geo";
import type { Transform, Viewport } from "@/components/map/interactive-map";

// 聚焦球馆簇 + 你的位置的取景框（与大地图同一套世界坐标）
const VB = { x: 18, y: 112, w: 332, h: 286 };

interface MapOverviewProps {
  courts: Court[];
  selectedId: string;
  kingId: string;
  transform: Transform | null;
  vp: Viewport | null;
}

export function MapOverview({
  courts,
  selectedId,
  kingId,
  transform,
  vp,
}: MapOverviewProps) {
  const routeD = toPathString(streetRoute(courtPoint(selectedId)));

  // 大地图当前可视世界矩形
  let frame: { x: number; y: number; w: number; h: number } | null = null;
  if (transform && vp) {
    frame = {
      x: -transform.x / transform.scale,
      y: -transform.y / transform.scale,
      w: vp.w / transform.scale,
      h: vp.h / transform.scale,
    };
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[13px] border border-[var(--line)] bg-[#070f0b] shadow-[0_8px_24px_rgba(0,0,0,.45)]">
      <svg
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="ovGlow" cx="50%" cy="46%" r="80%">
            <stop offset="0%" stopColor="#143b2a" />
            <stop offset="60%" stopColor="#0b211a" />
            <stop offset="100%" stopColor="#070f0b" />
          </radialGradient>
        </defs>

        <rect
          x={VB.x - 20}
          y={VB.y - 20}
          width={VB.w + 40}
          height={VB.h + 40}
          fill="url(#ovGlow)"
        />

        {/* 主干道十字 */}
        <g stroke="rgba(255,255,255,0.07)" strokeWidth="6" strokeLinecap="round">
          <line x1={USER.x} y1={VB.y - 10} x2={USER.x} y2={VB.y + VB.h + 10} />
          <line x1={VB.x - 10} y1={USER.y} x2={VB.x + VB.w + 10} y2={USER.y} />
        </g>

        {/* 选中路线 */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={routeD} stroke="rgba(34,224,161,0.28)" strokeWidth="7" />
          <path d={routeD} stroke="var(--accent)" strokeWidth="2.6" />
        </g>

        {/* 球馆点 */}
        {courts.map((c) => {
          const p = courtPoint(c);
          const active = c.id === selectedId;
          const isKing = c.id === kingId;
          return (
            <circle
              key={c.id}
              cx={p.x}
              cy={p.y}
              r={active ? 6 : 4}
              fill={active ? "var(--accent)" : isKing ? "var(--gold)" : "#cfe9dd"}
              stroke="#06241a"
              strokeWidth="2"
            />
          );
        })}

        {/* 你的位置 */}
        <circle cx={USER.x} cy={USER.y} r="9" fill="rgba(34,224,161,0.16)" />
        <circle cx={USER.x} cy={USER.y} r="5" fill="var(--accent)" stroke="#06241a" strokeWidth="2" />

        {/* 大地图当前取景框 */}
        {frame && (
          <rect
            x={frame.x}
            y={frame.y}
            width={frame.w}
            height={frame.h}
            rx="6"
            fill="rgba(34,224,161,0.08)"
            stroke="var(--accent)"
            strokeWidth="2.4"
          />
        )}
      </svg>

      {/* 角标 */}
      <span className="pointer-events-none absolute left-1.5 top-1.5 rounded-full bg-[rgba(7,15,11,0.78)] px-1.5 py-[1px] text-[8.5px] font-semibold tracking-wide text-[var(--accent)] backdrop-blur-[6px]">
        全局
      </span>
    </div>
  );
}
