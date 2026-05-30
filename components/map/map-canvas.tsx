import {
  type Court,
  RANGE_KM,
} from "@/lib/courts";
import {
  MAP_W,
  MAP_H,
  USER,
  VERTICALS,
  HORIZONTALS,
  courtPoint,
  streetRoute,
  toPathString,
} from "@/lib/map-geo";

const CX = USER.x;
const CY = USER.y;

interface MapCanvasProps {
  courts: Court[];
  selectedId: string | null;
  kingId: string;
  onSelect: (id: string) => void;
  children?: React.ReactNode;
}

export function MapCanvas({
  courts,
  selectedId,
  kingId,
  onSelect,
  children,
}: MapCanvasProps) {
  const selected = courts.find((c) => c.id === selectedId) ?? null;
  const routePts = selected ? streetRoute(courtPoint(selected)) : null;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="40%" r="75%">
            <stop offset="0%" stopColor="#163f2d" />
            <stop offset="55%" stopColor="#0c241a" />
            <stop offset="100%" stopColor="#070f0b" />
          </radialGradient>
          <radialGradient id="rangeFill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(34,224,161,0.14)" />
            <stop offset="65%" stopColor="rgba(34,224,161,0.04)" />
            <stop offset="100%" stopColor="rgba(34,224,161,0)" />
          </radialGradient>
        </defs>

        {/* 底图 */}
        <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="url(#mapGlow)" />

        {/* 街区色块（楼宇 / 绿地 / 水域）*/}
        <g>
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
            <rect
              key={i}
              x={x}
              y={y}
              width={w}
              height={h}
              rx="7"
              fill="rgba(255,255,255,0.025)"
            />
          ))}
          {/* 绿地公园 */}
          <rect x="252" y="148" width="58" height="46" rx="12" fill="rgba(34,224,161,0.07)" />
          <rect x="74" y="436" width="50" height="42" rx="12" fill="rgba(34,224,161,0.06)" />
        </g>

        {/* 河流 */}
        <path
          d="M -20 600 C 90 540, 130 470, 150 372 C 168 286, 250 250, 400 220 L 400 250 C 260 280, 196 312, 180 380 C 162 470, 110 560, -20 632 Z"
          fill="rgba(40,110,150,0.10)"
        />

        {/* —— 次干道（完整网格）—— */}
        <g stroke="rgba(255,255,255,0.045)" strokeWidth="7" strokeLinecap="round">
          {VERTICALS.map((x) => (
            <line key={`v${x}`} x1={x} y1={-20} x2={x} y2={MAP_H + 20} />
          ))}
          {HORIZONTALS.map((y) => (
            <line key={`h${y}`} x1={-20} y1={y} x2={MAP_W + 20} y2={y} />
          ))}
        </g>

        {/* —— 主干道 + 斜向大道 —— */}
        <g stroke="rgba(255,255,255,0.08)" strokeWidth="11" strokeLinecap="round">
          <line x1={CX} y1={-20} x2={CX} y2={MAP_H + 20} />
          <line x1={-20} y1={CY} x2={MAP_W + 20} y2={CY} />
          <line x1={-30} y1={MAP_H} x2={MAP_W + 30} y2={180} />
        </g>
        <g
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
          strokeDasharray="5 9"
        >
          <line x1={CX} y1={-20} x2={CX} y2={MAP_H + 20} />
          <line x1={-20} y1={CY} x2={MAP_W + 20} y2={CY} />
        </g>

        {/* —— 范围圈 —— */}
        <circle cx={CX} cy={CY} r="200" fill="url(#rangeFill)" />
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

        {/* —— 沿街折线路线 —— */}
        {routePts && (
          <g
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={toPathString(routePts)} stroke="rgba(34,224,161,0.30)" strokeWidth="9" />
            <path d={toPathString(routePts)} stroke="var(--accent)" strokeWidth="3.4" />
            <path
              d={toPathString(routePts)}
              stroke="#eafff6"
              strokeWidth="3.4"
              strokeDasharray="0.1 16"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-16.1"
                dur="0.9s"
                repeatCount="indefinite"
              />
            </path>
            {/* 转弯节点 */}
            {routePts.slice(1, -1).map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="3.2" fill="var(--accent)" stroke="#06241a" strokeWidth="1.5" />
            ))}
          </g>
        )}

        {/* —— 你的位置 —— */}
        <circle cx={CX} cy={CY} r="13" fill="rgba(34,224,161,0.18)">
          <animate attributeName="r" values="13;26;13" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle cx={CX} cy={CY} r="7" fill="var(--accent)" stroke="#06241a" strokeWidth="3" />
      </svg>

      {/* 范围 / 用户 文案 */}
      <span
        className="pointer-events-none absolute text-[10px] font-medium"
        style={{ left: CX + 150, top: CY - 150, color: "var(--accent)", opacity: 0.6 }}
      >
        约 {RANGE_KM} 公里
      </span>
      <span
        className="pointer-events-none absolute text-right text-[10px] font-semibold"
        style={{ left: CX - 62, width: 52, top: CY + 8, color: "var(--txt)", opacity: 0.85 }}
      >
        你的位置
      </span>

      {/* —— 球馆价格气泡（HTML，便于点按）—— */}
      {courts.map((court) => {
        const pt = courtPoint(court);
        const active = court.id === selectedId;
        const isKing = court.id === kingId;
        return (
          <button
            key={court.id}
            onClick={() => onSelect(court.id)}
            className="absolute z-10 flex flex-col items-center"
            style={{ left: pt.x, top: pt.y, transform: "translate(-50%, -100%)" }}
          >
            <span
              className={`relative whitespace-nowrap rounded-full px-2.5 py-[3px] text-[11px] font-bold shadow-[0_6px_16px_rgba(0,0,0,.4)] transition ${
                active
                  ? "bg-[var(--accent)] text-[#06241a]"
                  : "border border-[var(--line)] bg-[var(--glass)] text-[var(--txt)] backdrop-blur-[10px]"
              }`}
            >
              {isKing && <span className="mr-0.5">👑</span>}¥{court.pricePerHour}
              <span
                className={`absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[6px] border-x-transparent ${
                  active
                    ? "border-t-[color:var(--accent)]"
                    : "border-t-[color:var(--glass)]"
                }`}
              />
            </span>
            <span
              className={`mt-[7px] h-2 w-2 rounded-full ring-2 ring-black/30 ${
                active ? "bg-[var(--accent)]" : "bg-white/70"
              }`}
            />
            {active && (
              <span className="absolute left-1/2 top-full mt-1 max-w-[130px] -translate-x-1/2 truncate whitespace-nowrap rounded-md bg-black/55 px-1.5 py-px text-[9px] font-medium text-white backdrop-blur-[4px]">
                {court.name}
              </span>
            )}
          </button>
        );
      })}

      {children}
    </div>
  );
}
