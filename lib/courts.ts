export interface Court {
  id: string;
  name: string;
  rating: number; // 0–5
  pricePerHour: number; // ¥ / 小时
  distanceKm: number;
  openSlot: string;
  tags: string[];
  aiQuote: string; // AI 综合点评一句话
}

// 以「你的位置」为中心，半径 3km 内的球馆（温州 · 鹿城）
export const RANGE_KM = 3;

export const courts: Court[] = [
  {
    id: "feiniao",
    name: "飞鸟羽毛球馆",
    rating: 4.5,
    pricePerHour: 32,
    distanceKm: 0.8,
    openSlot: "今晚 18:00–23:00",
    tags: ["离你最近", "新风系统"],
    aiQuote: "离你最近、新风不闷，下班骑车 8 分钟就到。",
  },
  {
    id: "quanmin",
    name: "全民健身中心 · 3号场",
    rating: 5.0,
    pricePerHour: 40,
    distanceKm: 1.2,
    openSlot: "今晚 19:00–21:00",
    tags: ["灯光新", "地胶弹"],
    aiQuote: "灯光新、地胶弹，你上周来过，很合适。",
  },
  {
    id: "xingyue",
    name: "星跃运动空间",
    rating: 4.0,
    pricePerHour: 25,
    distanceKm: 1.6,
    openSlot: "今晚 16:00–24:00",
    tags: ["学生价", "夜场便宜"],
    aiQuote: "学生价、夜场便宜，约球凑人最划算的一家。",
  },
  {
    id: "lucheng",
    name: "鹿城体育馆",
    rating: 4.5,
    pricePerHour: 50,
    distanceKm: 2.1,
    openSlot: "全天开放",
    tags: ["专业木地板", "12 片场"],
    aiQuote: "专业木地板 12 片场，想打高质量对抗就来这。",
  },
  {
    id: "yushun",
    name: "羽顺羽毛球馆",
    rating: 4.0,
    pricePerHour: 30,
    distanceKm: 2.8,
    openSlot: "今晚 20:00–22:00",
    tags: ["熟客场", "缺网前手"],
    aiQuote: "熟客场氛围好，今晚正缺一个网前手。",
  },
  {
    id: "aoti",
    name: "奥体中心羽毛球馆",
    rating: 5.0,
    pricePerHour: 60,
    distanceKm: 3.0,
    openSlot: "今晚 09:00–22:00",
    tags: ["国家级场馆", "可观赛"],
    aiQuote: "国家级场馆、可观赛，仪式感顶配的一次约球。",
  },
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

// 性价比：评分越高、价格越低 → 分数越高（0–100）
export function valueScore(court: Court): number {
  const ratingPart = court.rating / 5;
  const pricePart = clamp((75 - court.pricePerHour) / 55, 0, 1);
  return Math.round((ratingPart * 0.5 + pricePart * 0.5) * 100);
}

export function valueLabel(score: number): string {
  if (score >= 85) return "超高性价比";
  if (score >= 75) return "高性价比";
  if (score >= 65) return "性价比适中";
  return "偏品质场";
}

// 驾车约 22km/h（城区）
export function drivingMinutes(km: number): number {
  return Math.max(1, Math.round((km / 22) * 60));
}

// 步行约 5km/h
export function walkingMinutes(km: number): number {
  return Math.max(1, Math.round((km / 5) * 60));
}

export function bestValueCourtId(list: Court[] = courts): string {
  return list.reduce((best, c) =>
    valueScore(c) > valueScore(best) ? c : best
  ).id;
}

// AI 综合推荐分：评分 + 距离 + 价格三者加权（0–1），用于排出「最优 / 次选」
export function recommendScore(court: Court): number {
  const rating = court.rating / 5;
  const proximity = clamp((RANGE_KM - court.distanceKm) / RANGE_KM, 0, 1);
  const value = clamp((75 - court.pricePerHour) / 55, 0, 1);
  return rating * 0.42 + proximity * 0.34 + value * 0.24;
}

// 按推荐分从高到低排序：[0] 最优结果，[1..] 次选结果
export function rankedCourts(list: Court[] = courts): Court[] {
  return [...list].sort((a, b) => recommendScore(b) - recommendScore(a));
}

export function recommendedCourtId(list: Court[] = courts): string {
  return rankedCourts(list)[0].id;
}

export type SortKey = "value" | "distance" | "rating";

export function sortCourts(list: Court[], key: SortKey): Court[] {
  const copy = [...list];
  switch (key) {
    case "distance":
      return copy.sort((a, b) => a.distanceKm - b.distanceKm);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    case "value":
    default:
      return copy.sort((a, b) => valueScore(b) - valueScore(a));
  }
}
