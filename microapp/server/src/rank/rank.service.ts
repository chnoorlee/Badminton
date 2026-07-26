
/**
 * 天梯模块 —— 从 feed.db 读取业余 Elo + 职业 BWF 双轨排名。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

function sanitize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) { out[k] = v ?? null; }
  return out;
}

@Injectable()
export class RankService {
  constructor(private readonly db: DatabaseService) {}

  listPlayers(kind?: string) {
    if (kind === 'amateur') {
      return this.db.all('feed', "SELECT * FROM player WHERE player_type = 'amateur' ORDER BY elo DESC").map(sanitize);
    }
    if (kind === 'pro') {
      return this.db.all('feed', "SELECT * FROM player WHERE player_type = 'pro' ORDER BY bwf_rank ASC NULLS LAST, elo DESC").map(sanitize);
    }
    return this.db.all('feed', 'SELECT * FROM player ORDER BY elo DESC').map(sanitize);
  }

  getPlayer(pid: number) {
    return this.db.get('feed', 'SELECT * FROM player WHERE id = ?', [pid]);
  }

  leaderboardAmateur() {
    return this.db.all('feed', "SELECT * FROM player WHERE player_type = 'amateur' ORDER BY elo DESC").map(sanitize);
  }

  leaderboardPro(category?: string) {
    let sql = "SELECT * FROM player WHERE player_type = 'pro'";
    const params: unknown[] = [];
    if (category) { sql += ' AND bwf_category = ?'; params.push(category); }
    sql += ' ORDER BY bwf_rank ASC NULLS LAST';
    return this.db.all('feed', sql, params).map(sanitize);
  }

  eloHistory(pid: number) {
    return this.db.all('feed', 'SELECT * FROM elo_history WHERE player_id = ? ORDER BY ts DESC', [pid]).map(sanitize);
  }

  registerPlayer(p: { name: string; player_type: string; play_style?: string; venue_id?: number }) {
    const result = this.db.run('feed',
      'INSERT INTO player (name, player_type, elo, match_count, win_count, play_style, venue_id, created_ts) VALUES (?, ?, 1200, 0, 0, ?, ?, ?)',
      [p.name, p.player_type ?? 'amateur', p.play_style ?? '', p.venue_id ?? null, Date.now() / 1000]);
    return this.db.get('feed', 'SELECT * FROM player WHERE id = ?', [result.lastInsertRowid]);
  }
}
