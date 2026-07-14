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
}

async function j<T>(path: string): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export const tourApi = {
  counts: () => j<{ series: number; events: number }>("/tournament/counts"),
  series: () => j<Series[]>("/tournament/series"),
  events: (seriesId?: number) =>
    j<Event[]>(`/tournament/events${seriesId ? `?series_id=${seriesId}` : ""}`),
};
