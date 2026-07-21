/** 天梯 API 客户端。服务端 FastAPI 默认 http://localhost:8077。 */
const API_BASE = process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

export interface RankPlayer {
  id: number;
  name: string;
  player_type: "amateur" | "pro";
  elo: number | null;
  match_count: number;
  win_count: number;
  play_style: string;
  bwf_rank: number | null;
  bwf_points: number | null;
  bwf_category: string;
  country: string;
}

async function g<T>(p: string): Promise<T> {
  const r = await fetch(`${API_BASE}${p}`);
  if (!r.ok) throw new Error(`${p} ${r.status}`);
  return r.json();
}

export const rankApi = {
  amateur: () => g<RankPlayer[]>("/rank/leaderboard/amateur"),
  pro: (category = "MS") => g<RankPlayer[]>(`/rank/leaderboard/pro?category=${category}`),
};
