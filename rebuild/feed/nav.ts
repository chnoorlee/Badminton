/**
 * 卡片"进小程序看详情"的跳转目标解析。
 *
 * 两种运行环境:
 *  - 真机抖音(window.tt.miniProgram):走小程序内 deeplink(card.deeplink.path)。
 *  - web 模拟(当前):落到消费者小程序对应模块路由,带上 deeplink.params。
 *
 * MODULE_ROUTE = 卡片类型 → 消费者小程序内模块路由。接入真机后 path 以 deeplink 为准。
 */
import type { CardEntry, CardType } from "./types";

export const MODULE_ROUTE: Record<CardType, string> = {
  shopping: "/shop", // 装备选购
  tournament: "/tournament", // 羽坛赛事
  venue: "/booking", // 约球/订场 → 定场
  coaching: "/coaching", // 教学 · 无头播放器(分类教学视频)
};

function qs(params?: Record<string, string>): string {
  if (!params || Object.keys(params).length === 0) return "";
  return "?" + new URLSearchParams(params).toString();
}

export function inDouyin(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean((window as unknown as { tt?: { miniProgram?: unknown } }).tt?.miniProgram)
  );
}

/**
 * 解析目标:
 *  - kind:"schema" → 真机抖音,target 是小程序内页面路径(交给 tt.miniProgram.navigateTo)
 *  - kind:"route"  → web 模拟,target 是本应用路由(交给 next router.push)
 */
export function resolveMiniTarget(card: CardEntry): { kind: "schema" | "route"; target: string } {
  const link = card.deeplink;
  if (inDouyin() && link?.path) {
    return { kind: "schema", target: `/${link.path}${qs(link.params)}` };
  }
  const route = MODULE_ROUTE[card.type] ?? "/";
  return { kind: "route", target: `${route}${qs(link?.params)}` };
}
