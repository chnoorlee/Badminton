"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type Court } from "@/lib/courts";
import {
  MAP_W,
  MAP_H,
  USER,
  VERTICALS,
  HORIZONTALS,
  courtPoint,
  streetRoute,
  toPathString,
  routeBounds,
  type Pt,
} from "@/lib/map-geo";
import { MAP_SPRING } from "@/lib/animation";
import { useMapGestures } from "@/components/map/use-map-gestures";

const MIN_SCALE = 0.78;
const MAX_SCALE = 3.2;
const OVERSCAN = 170;

export type Transform = { x: number; y: number; scale: number };
export type Viewport = { w: number; h: number };

function clampNum(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function clampTransform(t: Transform, vp: Viewport): Transform {
  const scale = clampNum(t.scale, MIN_SCALE, MAX_SCALE);
  const visW = vp.w / scale;
  const visH = vp.h / scale;
  const wMinX = -OVERSCAN;
  const wMaxX = MAP_W + OVERSCAN;
  const wMinY = -OVERSCAN;
  const wMaxY = MAP_H + OVERSCAN;

  let x = t.x;
  let y = t.y;

  if (visW >= wMaxX - wMinX) {
    x = vp.w / 2 - ((wMinX + wMaxX) / 2) * scale;
  } else {
    const left = clampNum(-x / scale, wMinX, wMaxX - visW);
    x = -left * scale;
  }
  if (visH >= wMaxY - wMinY) {
    y = vp.h / 2 - ((wMinY + wMaxY) / 2) * scale;
  } else {
    const top = clampNum(-y / scale, wMinY, wMaxY - visH);
    y = -top * scale;
  }
  return { x, y, scale };
}

function centerOn(pt: Pt, scale: number, vp: Viewport): Transform {
  return clampTransform(
    { x: vp.w / 2 - pt.x * scale, y: vp.h / 2 - pt.y * scale, scale },
    vp
  );
}

function fitScale(b: ReturnType<typeof routeBounds>, vp: Viewport, padPx: number) {
  const bw = Math.max(b.maxX - b.minX, 1);
  const bh = Math.max(b.maxY - b.minY, 1);
  const sx = (vp.w - padPx * 2) / bw;
  const sy = (vp.h - padPx * 2) / bh;
  return clampNum(Math.min(sx, sy), MIN_SCALE, MAX_SCALE);
}

function frameForCourt(
  id: string,
  vp: Viewport,
  prevScale: number
): Transform {
  const pts = streetRoute(courtPoint(id));
  const b = routeBounds(pts);
  const center = { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
  const fit = fitScale(b, vp, 78);
  const scale = clampNum(Math.min(prevScale, fit), 0.92, MAX_SCALE);
  return centerOn(center, scale, vp);
}

interface InteractiveMapProps {
  courts: Court[];
  selectedId: string;
  kingId: string;
  onSelect: (id: string) => void;
  onViewportChange?: (t: Transform, vp: Viewport) => void;
  recenterSignal?: number;
}

export function InteractiveMap({
  courts,
  selectedId,
  kingId,
  onSelect,
  onViewportChange,
  recenterSignal = 0,
}: InteractiveMapProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  const [vp, setVp] = useState<Viewport | null>(null);
  const [transform, setTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
  const [animating, setAnimating] = useState(false);

  const tRef = useRef(transform);
  const vpRef = useRef<Viewport | null>(vp);
  const didInit = useRef(false);

  useEffect(() => {
    tRef.current = transform;
    vpRef.current = vp;
  });

  const apply = useCallback((next: Transform) => {
    const v = vpRef.current;
    if (!v) return;
    setTransform(clampTransform(next, v));
  }, []);

  const { relPoint, onPointerDown, onPointerMove, onPointerUp } =
    useMapGestures(viewportRef, apply, tRef, MIN_SCALE, MAX_SCALE, onSelect, setAnimating);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setVp({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!vp || didInit.current) return;
    didInit.current = true;
    setTransform(frameForCourt(selectedId, vp, 1.05));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vp]);

  useEffect(() => {
    if (!vp || !didInit.current) return;
    const target = frameForCourt(selectedId, vp, tRef.current.scale);
    setAnimating(true);
    setTransform(clampTransform(target, vp));
    const node = worldRef.current;
    if (!node) return;
    const done = () => setAnimating(false);
    node.addEventListener("transitionend", done, { once: true });
    const fallback = window.setTimeout(done, 720);
    return () => {
      node.removeEventListener("transitionend", done);
      window.clearTimeout(fallback);
    };
  }, [selectedId, vp]);

  useEffect(() => {
    if (!vp || !didInit.current || recenterSignal === 0) return;
    setAnimating(true);
    setTransform(frameForCourt(selectedId, vp, 1.05));
    const node = worldRef.current;
    if (!node) return;
    const done = () => setAnimating(false);
    node.addEventListener("transitionend", done, { once: true });
    const fallback = window.setTimeout(done, 720);
    return () => {
      node.removeEventListener("transitionend", done);
      window.clearTimeout(fallback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recenterSignal]);

  useEffect(() => {
    if (vp) onViewportChange?.(transform, vp);
  }, [transform, vp, onViewportChange]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const t = tRef.current;
      const mid = relPoint(e.clientX, e.clientY);
      const factor = Math.exp(-e.deltaY * 0.0016);
      const scale = clampNum(t.scale * factor, MIN_SCALE, MAX_SCALE);
      const world = { x: (mid.x - t.x) / t.scale, y: (mid.y - t.y) / t.scale };
      setAnimating(false);
      apply({ x: mid.x - world.x * scale, y: mid.y - world.y * scale, scale });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [apply, relPoint]);

  const { x, y, scale } = transform;
  const selectedRoute = streetRoute(courtPoint(selectedId));

  return (
    <div
      ref={viewportRef}
      className="absolute inset-0 touch-none select-none overflow-hidden"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div
        ref={worldRef}
        style={{
          width: MAP_W,
          height: MAP_H,
          transformOrigin: "0 0",
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          transition: animating ? MAP_SPRING : "none",
          willChange: "transform",
        }}
      >
        <CityLayer routePts={selectedRoute} />

        {courts.map((court) => {
          const pt = courtPoint(court);
          const active = court.id === selectedId;
          const isKing = court.id === kingId;
          return (
            <div
              key={court.id}
              style={{ position: "absolute", left: pt.x, top: pt.y }}
            >
              <div style={{ transform: `scale(${1 / scale})`, transformOrigin: "0 0" }}>
                <button
                  data-court-id={court.id}
                  className="flex flex-col items-center"
                  style={{ transform: "translate(-50%, -100%)" }}
                  aria-label={court.name}
                >
                  <span
                    className={`relative whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11px] font-bold shadow-[0_6px_16px_rgba(0,0,0,.45)] transition-colors ${
                      active
                        ? "bg-[var(--accent)] text-[#06241a]"
                        : "border border-[var(--line)] bg-[rgba(9,24,17,0.86)] text-[var(--txt)] backdrop-blur-[10px]"
                    }`}
                  >
                    {isKing && <span className="mr-0.5">👑</span>}¥
                    {court.pricePerHour}
                    <span
                      className={`absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[6px] border-x-transparent ${
                        active
                          ? "border-t-[color:var(--accent)]"
                          : "border-t-[rgba(9,24,17,0.86)]"
                      }`}
                    />
                  </span>
                  <span
                    className={`mt-[7px] h-2.5 w-2.5 rounded-full ring-2 ring-black/40 transition-transform ${
                      active ? "scale-125 bg-[var(--accent)]" : "bg-white/75"
                    }`}
                  />
                  {active && (
                    <span className="absolute left-1/2 top-full mt-1 max-w-[140px] -translate-x-1/2 truncate whitespace-nowrap rounded-md bg-black/60 px-1.5 py-px text-[9.5px] font-medium text-white backdrop-blur-[4px]">
                      {court.name}
                    </span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CityLayer({ routePts }: { routePts: Pt[] }) {
  const CX = USER.x;
  const CY = USER.y;
  const routeD = toPathString(routePts);

  return (
    <svg
      width={MAP_W}
      height={MAP_H}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      style={{ display: "block" }}
    >
      <defs>
        <radialGradient id="imapGlow" cx="50%" cy="40%" r="80%">
          <stop offset="0%" stopColor="#163f2d" />
          <stop offset="55%" stopColor="#0c241a" />
          <stop offset="100%" stopColor="#070f0b" />
        </radialGradient>
        <radialGradient id="imapRange" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(34,224,161,0.14)" />
          <stop offset="65%" stopColor="rgba(34,224,161,0.04)" />
          <stop offset="100%" stopColor="rgba(34,224,161,0)" />
        </radialGradient>
      </defs>

      <rect
        x={-OVERSCAN}
        y={-OVERSCAN}
        width={MAP_W + OVERSCAN * 2}
        height={MAP_H + OVERSCAN * 2}
        fill="url(#imapGlow)"
      />

      <g fill="rgba(255,255,255,0.025)">
        {[
          [20, 80, 40, 44],
          [134, 82, 44, 40],
          [252, 90, 50, 34],
          [20, 200, 40, 44],
          [310, 200, 44, 50],
          [134, 396, 44, 30],
          [252, 396, 50, 30],
          [20, 470, 50, 44],
          [300, 470, 54, 44],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="7" />
        ))}
      </g>
      <rect x="252" y="148" width="58" height="46" rx="12" fill="rgba(34,224,161,0.07)" />
      <rect x="74" y="436" width="50" height="42" rx="12" fill="rgba(34,224,161,0.06)" />

      <path
        d="M -20 600 C 90 540, 130 470, 150 372 C 168 286, 250 250, 400 220 L 400 250 C 260 280, 196 312, 180 380 C 162 470, 110 560, -20 632 Z"
        fill="rgba(40,110,150,0.10)"
      />

      <g stroke="rgba(255,255,255,0.045)" strokeWidth="7" strokeLinecap="round">
        {VERTICALS.map((vx) => (
          <line key={`v${vx}`} x1={vx} y1={-OVERSCAN} x2={vx} y2={MAP_H + OVERSCAN} />
        ))}
        {HORIZONTALS.map((hy) => (
          <line key={`h${hy}`} x1={-OVERSCAN} y1={hy} x2={MAP_W + OVERSCAN} y2={hy} />
        ))}
      </g>

      <g stroke="rgba(255,255,255,0.08)" strokeWidth="11" strokeLinecap="round">
        <line x1={CX} y1={-OVERSCAN} x2={CX} y2={MAP_H + OVERSCAN} />
        <line x1={-OVERSCAN} y1={CY} x2={MAP_W + OVERSCAN} y2={CY} />
        <line x1={-30} y1={MAP_H} x2={MAP_W + 30} y2={180} />
      </g>
      <g stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="5 9">
        <line x1={CX} y1={-OVERSCAN} x2={CX} y2={MAP_H + OVERSCAN} />
        <line x1={-OVERSCAN} y1={CY} x2={MAP_W + OVERSCAN} y2={CY} />
      </g>

      <circle cx={CX} cy={CY} r="200" fill="url(#imapRange)" />
      <circle
        cx={CX}
        cy={CY}
        r="200"
        fill="none"
        stroke="rgba(34,224,161,0.30)"
        strokeWidth="1.5"
        strokeDasharray="3 8"
      />
      <circle
        cx={CX}
        cy={CY}
        r="110"
        fill="none"
        stroke="rgba(34,224,161,0.16)"
        strokeWidth="1"
        strokeDasharray="2 9"
      />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={routeD} stroke="rgba(34,224,161,0.30)" strokeWidth="9" />
        <path d={routeD} stroke="var(--accent)" strokeWidth="3.4" />
        <path d={routeD} stroke="#eafff6" strokeWidth="3.4" strokeDasharray="0.1 16">
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="-16.1"
            dur="0.9s"
            repeatCount="indefinite"
          />
        </path>
        {routePts.slice(1, -1).map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="3.2"
            fill="var(--accent)"
            stroke="#06241a"
            strokeWidth="1.5"
          />
        ))}
      </g>

      <circle cx={CX} cy={CY} r="13" fill="rgba(34,224,161,0.18)">
        <animate attributeName="r" values="13;26;13" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;0;0.5" dur="2.4s" repeatCount="indefinite" />
      </circle>
      <circle cx={CX} cy={CY} r="7" fill="var(--accent)" stroke="#06241a" strokeWidth="3" />
    </svg>
  );
}
