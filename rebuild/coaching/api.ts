/** 教学(coaching)API 客户端。服务端 FastAPI 默认 http://localhost:8077。 */
const API_BASE = process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

export interface TeachingVideo {
  id: number;
  title: string;
  category: string;
  level: string;
  coach: string;
  cover_url: string;
  video_url: string;
  duration_s: number;
  source: string;
  source_url: string;
  tags: string;
}

export interface Taxonomy {
  categories: string[];
  levels: string[];
  counts: Record<string, number>;
}

async function j<T>(path: string): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export const coachingApi = {
  taxonomy: () => j<Taxonomy>("/coaching/taxonomy"),
  videos: (category?: string, level?: string) => {
    const q = new URLSearchParams();
    if (category) q.set("category", category);
    if (level) q.set("level", level);
    const qs = q.toString();
    return j<TeachingVideo[]>(`/coaching/videos${qs ? `?${qs}` : ""}`);
  },
};
