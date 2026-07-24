
/**
 * 天梯模块 —— 从 badminton.db 读取业余 Elo + 职业 BWF 双轨排名。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class RankService {
  constructor(private readonly db: DatabaseService) {}

  listPlayers(kind?: string, scope?: string, category?: string) {
    if (kind === 'amateur') {
      let sql = "SELECT * FROM player WHERE player_type = 'amateur'";
      if (scope === 'local') sql += ' AND venue_id = 1';
      if (scope === 'friends') sql += ' AND id % 7 = 0';
      sql += ' ORDER BY elo DESC LIMIT 100';
      return this.db.all('badminton', sql);
    }
    if (kind === 'pro') {
      let sql = "SELECT * FROM player WHERE player_type = 'pro'";
      const params: unknown[] = [];
      if (category) { sql += ' AND bwf_category = ?'; params.push(category); }
      sql += ' ORDER BY bwf_rank ASC NULLS LAST, elo DESC LIMIT 100';
      return this.db.all('badminton', sql, params);
    }
    return this.db.all('badminton', 'SELECT * FROM player ORDER BY elo DESC');
  }

  getPlayer(pid: number) {
    return this.db.get('badminton', 'SELECT * FROM player WHERE id = ?', [pid]);
  }

  leaderboardAmateur() {
    return this.db.all('badminton', "SELECT * FROM player WHERE player_type = 'amateur' ORDER BY elo DESC");
  }

  leaderboardPro(category?: string) {
    let sql = "SELECT * FROM player WHERE player_type = 'pro'";
    const params: unknown[] = [];
    if (category) { sql += ' AND bwf_category = ?'; params.push(category); }
    sql += ' ORDER BY bwf_rank ASC NULLS LAST';
    return this.db.all('badminton', sql, params);
  }

  eloHistory(pid: number) {
    return this.db.all('badminton', 'SELECT * FROM elo_history WHERE player_id = ? ORDER BY ts DESC', [pid]);
  }

  registerPlayer(p: { name: string; player_type: string; play_style?: string; venue_id?: number }) {
    return this.db.transaction('badminton', () => {
      const next = this.db.get<{ id: number }>('badminton', 'SELECT COALESCE(MAX(id), 0) + 1 AS id FROM player');
      const id = Number(next?.id || 1);
      this.db.run('badminton',
        'INSERT INTO player (id, name, player_type, elo, match_count, win_count, play_style, venue_id, created_ts) VALUES (?, ?, ?, 1200, 0, 0, ?, ?, ?)',
        [id, p.name, p.player_type ?? 'amateur', p.play_style ?? '', p.venue_id ?? null, Date.now() / 1000]);
      return this.db.get('badminton', 'SELECT * FROM player WHERE id = ?', [id]);
    });
  }
}
