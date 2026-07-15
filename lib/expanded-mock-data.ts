export const EQUIPMENT_PRODUCTS = {
  featured: {
    emoji: "🏸",
    name: "YONEX 天斧100ZZ",
    price: "¥1,899",
    tags: ["杀球利器", "进攻首选", "石宇奇同款"],
    reason: "你偏进攻双打，这支拍中杆硬、头重感强，杀球穿透力明显提升。",
  },
  secondary: [
    { emoji: "👟", name: "Victor A970ACE 羽毛球鞋", price: "¥899", rating: "★★★★★" },
    { emoji: "🎯", name: "RSL 7号球 · 训练耐打", price: "¥85/筒", rating: "★★★★" },
  ],
} as const;

export const TOURNAMENTS = [
  { emoji: "🏆", name: "2026 城市业余羽毛球联赛", status: "报名中", tone: "pink", prefix: "⏰ 5月–7月 · 每周末 ·", highlight: "C 组", suffix: "还缺 1 人" },
  { emoji: "🤝", name: "周末双打邀请赛", status: "即将截止", tone: "gold", prefix: "⏰ 本周六 14:00 ·", highlight: "D 组", suffix: "已报 12 组" },
  { emoji: "📺", name: "苏迪曼杯 2026 · 焦点前瞻", status: null, tone: "none", prefix: "⏰ 5月25日 20:00 · ⭐", highlight: "石宇奇", suffix: "男单出战" },
] as const;

export const TOURNAMENT_TESTIMONIAL = {
  quote: "报名这赛真挺值，认识了一堆同水平球友，现在天天约得到人！",
  author: "— 🟢 阿凯爱杀球",
} as const;

export const VENUES = [
  { name: "全民健身中心 · 3号场", distance: "1.2km", time: "今晚 19:00–21:00", price: "¥60", rating: "★★★★★", reason: "灯光新、地胶弹，你上周来过，很合适。", featured: true },
  { name: "羽顺羽毛球馆", distance: "2.8km", time: "明早 10:00–12:00", price: "¥45", rating: "★★★★", reason: "", featured: false },
  { name: "飞扬运动中心", distance: "4.5km", time: "今晚 20:00–22:00", price: "¥55", rating: "★★★★", reason: "", featured: false },
] as const;

export type CoachingView = "index" | "smash" | "clear";
export interface CoachingCategory {
  id: string;
  name: string;
  desc: string;
  preview?: number;
  items: { label: string; view?: CoachingView; lvl?: string }[];
}

export const COACHING_CATEGORIES: CoachingCategory[] = [
  {
    id: "basic",
    name: "入门",
    desc: "打好地基的基础动作",
    preview: 4,
    items: [
      { label: "基础拍法：正手高远", view: "clear", lvl: "★★☆☆☆" },
      { label: "基础握拍：正手", lvl: "★☆☆☆☆" },
      { label: "基础握拍：反手", lvl: "★☆☆☆☆" },
      { label: "基础发球：正手发球", lvl: "★☆☆☆☆" },
      { label: "基础发球：反手发球", lvl: "★★☆☆☆" },
      { label: "基础拍法：正手挑球", lvl: "★★☆☆☆" },
    ],
  },
  {
    id: "inter",
    name: "进阶",
    desc: "进攻连接 · 单双打技战术",
    items: [
      { label: "基础步法：杀球上网", view: "smash", lvl: "★★★☆☆" },
      { label: "基础步法：左右截杀", lvl: "★★★☆☆" },
      { label: "基础步法：四方步法", lvl: "★★★☆☆" },
      { label: "单打技术：反手高远", lvl: "★★★☆☆" },
      { label: "打破僵局：多拍变线", lvl: "★★★★☆" },
      { label: "打破僵局：多拍变速", lvl: "★★★★☆" },
      { label: "单打技术：鱼跃救球", lvl: "★★★★☆" },
      { label: "单打技术：远端救球", lvl: "★★★★☆" },
      { label: "单打判断：出界、下网、感知", lvl: "★★★★☆" },
      { label: "双打技术：多次扑杀", lvl: "★★★★☆" },
      { label: "双打知识：追身、盲区、职责", lvl: "★★★★☆" },
      { label: "双打技术：离场救球", lvl: "★★★★★" },
    ],
  },
];
