import { type Court } from "./courts";

// 虚拟城市地图坐标系（与手机屏幕一致，370 × 798，1:1 无形变）
export const MAP_W = 370;
export const MAP_H = 798;

// 你的位置 —— 城市中心路口
export const USER = { x: 185, y: 312 };

// 街道网格（路口都落在这些线的交点上）
export const VERTICALS = [11, 69, 127, 185, 243, 301, 359];
export const HORIZONTALS = [
  12, 72, 132, 192, 252, 312, 372, 432, 492, 552, 612, 672, 732,
];

// 每家球馆在城市里的路口坐标（都在街道交点上，便于沿街规划折线）
export const COURT_POS: Record<string, { x: number; y: number }> = {
  feiniao: { x: 243, y: 252 }, // 东北 · 最近
  quanmin: { x: 301, y: 312 }, // 正东
  xingyue: { x: 69, y: 372 }, // 西南 · 性价比之王
  lucheng: { x: 301, y: 372 }, // 东南
  yushun: { x: 69, y: 192 }, // 西北
  aoti: { x: 127, y: 132 }, // 北 · 最远
};

export type Pt = { x: number; y: number };

export function courtPoint(court: Court | string): Pt {
  const id = typeof court === "string" ? court : court.id;
  return COURT_POS[id] ?? USER;
}

// 沿街道规划的折线路径（直角转弯，模拟真实城市路网，绝不走对角直线）
export function streetRoute(to: Pt, from: Pt = USER): Pt[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // 同一条街 → 直行
  if (dx === 0 || dy === 0) return [from, to];
  // 先沿出发道路走一格，再横向到目标街，再纵向到达 → 形成 1~2 个直角弯
  const jogY = from.y + Math.sign(dy) * 60;
  const raw: Pt[] = [from, { x: from.x, y: jogY }, { x: to.x, y: jogY }, to];
  // 去掉重合点（目标恰好一格之外时折线会退化为 L 形）
  return raw.filter(
    (p, i) => i === 0 || p.x !== raw[i - 1].x || p.y !== raw[i - 1].y
  );
}

export function toPathString(pts: Pt[]): string {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
}

export type Bounds = { minX: number; minY: number; maxX: number; maxY: number };

// 折线（含起终点）的包围盒，用于「框住整条路线」的镜头计算
export function routeBounds(pts: Pt[]): Bounds {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

export function midpoint(a: Pt, b: Pt): Pt {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// 折线总长度（像素），用于路线信息或动画
export function routeLength(pts: Pt[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return total;
}
