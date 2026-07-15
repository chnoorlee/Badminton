import type { SceneId } from "@/lib/mock-data";

const KEYS = {
  profile: "little-universe.profile",
  lastVisit: "little-universe.last-visit",
  visits: "little-universe.visits",
  joined: "little-universe.joined-scenes",
  demo: "little-universe.demo",
} as const;

export interface LocalProfile {
  time: string;
  style: string;
  summary: string;
}

export interface VisitSnapshot {
  previousVisit: number | null;
  visitCount: number;
  variation: number;
}

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function readProfile(): LocalProfile | null {
  if (typeof window === "undefined") return null;
  return safeParse<LocalProfile | null>(localStorage.getItem(KEYS.profile), null);
}

export function saveProfile(profile: LocalProfile) {
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export function registerVisit(): VisitSnapshot {
  const now = Date.now();
  const previousVisit = Number(localStorage.getItem(KEYS.lastVisit)) || null;
  const visitCount = (Number(localStorage.getItem(KEYS.visits)) || 0) + 1;
  localStorage.setItem(KEYS.lastVisit, String(now));
  localStorage.setItem(KEYS.visits, String(visitCount));
  return { previousVisit, visitCount, variation: visitCount % 3 };
}

export function formatLastVisit(previousVisit: number | null): string {
  if (!previousVisit) return "第一次刷到你，先认识一下";
  const minutes = Math.max(1, Math.round((Date.now() - previousVisit) / 60_000));
  if (minutes < 60) return `你上次看这里是 ${minutes} 分钟前，现在有更新`;
  const hours = Math.max(1, Math.round(minutes / 60));
  return `你上次看这里是 ${hours} 小时前，现在有更新`;
}

export function readJoinedScenes(): SceneId[] {
  if (typeof window === "undefined") return [];
  return safeParse<SceneId[]>(localStorage.getItem(KEYS.joined), []);
}

export function markSceneJoined(scene: SceneId): SceneId[] {
  const next = Array.from(new Set([...readJoinedScenes(), scene]));
  localStorage.setItem(KEYS.joined, JSON.stringify(next));
  return next;
}

export function readDemoMode(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEYS.demo) === "true";
}

export function saveDemoMode(enabled: boolean) {
  localStorage.setItem(KEYS.demo, String(enabled));
}

export function resetLocalMemory() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
}

