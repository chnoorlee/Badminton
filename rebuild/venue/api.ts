/** 场馆端(B 端) API 客户端。服务端 FastAPI 默认 http://localhost:8077。 */
const API_BASE = process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

export interface ScoreReason {
  key: string;
  label: string;
  icon: string;
}
export interface FormatPreset {
  key: string;
  label: string;
  target_points: number;
  win_by: number;
  cap_points: number | null;
  best_of: number;
}
export interface Court {
  id: number;
  name: string;
  status: string;
  price_per_hour: number;
  tags: string;
}
export interface Coach {
  id: number;
  name: string;
  level: string;
  specialty: string;
  phone: string;
  status: string;
}
export interface Competition {
  id: number;
  name: string;
  category: string;
  target_points: number;
  win_by: number;
  cap_points: number | null;
  best_of: number;
  status: string;
  start_time: string;
  signup_open?: string;
  registered?: number;
}

export interface CourtUnit {
  id: number;
  venue_id: number;
  no: number;
  status: string;
  note: string;
}

export interface CourtState {
  key: string;
  color: string;
  busy: boolean;
}

export interface FloorSummary {
  total: number;
  in_use: number;
  free: number;
  by_status: Record<string, number>;
}

export interface VenueOverview {
  id: number;
  name: string;
  distance_km: number | null;
  coach_count: number;
  coaches: { name: string; level: string; specialty: string; status: string }[];
  court_total: number;
  in_use: number;
  free: number;
  by_status: Record<string, number>;
}
export interface Match {
  id: number;
  competition_id: number | null;
  court_id: number | null;
  referee: string;
  side_a: string;
  side_b: string;
  target_points: number;
  win_by: number;
  cap_points: number | null;
  best_of: number;
  score_a: number;
  score_b: number;
  games_a: number;
  games_b: number;
  current_game: number;
  status: string;
  winner: string | null;
}
export interface ScoreEvent {
  id: number;
  match_id: number;
  side: string;
  reason: string;
  score_a: number;
  score_b: number;
  ts: number;
}

async function vget<T>(path: string): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`);
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}
async function vsend<T>(path: string, method: string, body?: unknown): Promise<T> {
  const r = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json();
}

export interface BestOfOption {
  value: number;
  label: string;
}

export const venueApi = {
  meta: () =>
    vget<{ score_reasons: ScoreReason[]; format_presets: FormatPreset[]; best_of_options: BestOfOption[]; court_states: CourtState[] }>(
      "/venue/meta",
    ),
  // 场馆管理台
  floor: () => vget<CourtUnit[]>("/venue/floor"),
  summary: () => vget<FloorSummary>("/venue/summary"),
  setCourtStatus: (id: number, status: string, note = "") =>
    vsend<CourtUnit>(`/venue/floor/${id}/status`, "POST", { status, note }),
  completedMatches: (limit = 30) => vget<Match[]>(`/venue/matches/completed?limit=${limit}`),
  venuesOverview: () => vget<VenueOverview[]>("/venue/venues/overview"),
  // 场地
  courts: () => vget<Court[]>("/venue/courts"),
  addCourt: (c: Partial<Court>) => vsend<Court>("/venue/courts", "POST", c),
  updateCourt: (id: number, data: Partial<Court>) => vsend<Court>(`/venue/courts/${id}`, "PATCH", data),
  // 教练
  coaches: () => vget<Coach[]>("/venue/coaches"),
  addCoach: (c: Partial<Coach>) => vsend<Coach>("/venue/coaches", "POST", c),
  // 竞赛
  competitions: () => vget<Competition[]>("/venue/competitions"),
  addCompetition: (c: Partial<Competition>) => vsend<Competition>("/venue/competitions", "POST", c),
  // 对局 + 计分
  matches: (competitionId?: number) =>
    vget<Match[]>(`/venue/matches${competitionId ? `?competition_id=${competitionId}` : ""}`),
  addMatch: (m: Record<string, unknown>) => vsend<Match>("/venue/matches", "POST", m),
  getMatch: (id: number) => vget<Match>(`/venue/matches/${id}`),
  events: (id: number) => vget<ScoreEvent[]>(`/venue/matches/${id}/events`),
  startMatch: (id: number) => vsend<Match>(`/venue/matches/${id}/start`, "POST"),
  score: (id: number, side: "a" | "b", reason: string) =>
    vsend<Match>(`/venue/matches/${id}/score`, "POST", { side, reason }),
  undo: (id: number) => vsend<Match>(`/venue/matches/${id}/undo`, "POST"),
};
