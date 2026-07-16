/** 赛事 API 客户端。服务端 FastAPI 默认 http://localhost:8077。 */
const API_BASE = process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

export interface Series {
  id: number;
  name: string;
  url: string;
}

export interface Event {
  tid: number;
  series_id: number;
  series_name: string;
  year: number | null;
  name: string;
  url: string;
  champions?: string;
  level?: string | null;
  location?: string | null;
  date_start?: string | null;
  date_end?: string | null;
}

export interface Entry {
  id: number;
  tid: number;
  type: number;
  project: string;
  player: string;
  seed: string;
}

export interface Match {
  id: number;
  tid: number;
  match_date: string;
  court: string;
  project: string;
  round: string;
  match_time: string;
  player_a: string;
  seed_a: string;
  player_b: string;
  seed_b: string;
  games_a: number | null;
  games_b: number | null;
  sets: string;
  duration: string;
}

export interface EventDetail {
  event: Event | null;
  dates: string[];
  entries: number;
  matches: number;
}

// 项目 type → 中文
export const PROJECT_TYPES: { type: number; name: string }[] = [
  { type: 6, name: "男单" },
  { type: 7, name: "女单" },
  { type: 8, name: "男双" },
  { type: 9, name: "女双" },
  { type: 10, name: "混双" },
];

async function j<T>(path: string): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export const tourApi = {
  counts: () => j<{ series: number; events: number; entries: number; matches: number }>("/tournament/counts"),
  series: () => j<Series[]>("/tournament/series"),
  events: (seriesId?: number) =>
    j<Event[]>(`/tournament/events${seriesId ? `?series_id=${seriesId}` : ""}`),
  eventDetail: (tid: number) => j<EventDetail>(`/tournament/event/${tid}`),
  entries: (tid: number, type?: number) =>
    j<Entry[]>(`/tournament/entries?tid=${tid}${type ? `&type=${type}` : ""}`),
  matches: (tid: number, date?: string) =>
    j<Match[]>(`/tournament/matches?tid=${tid}${date ? `&date=${date}` : ""}`),
};
