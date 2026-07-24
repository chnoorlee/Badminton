
/**
 * 赛事模块 —— 从 feed.db 读取系列、赛事、对阵真实数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

function sanitize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) { out[k] = v ?? null; }
  return out;
}

@Injectable()
export class TournamentService {
  constructor(private readonly db: DatabaseService) {}

  listSeries() {
    return this.db.all('feed', 'SELECT * FROM tour_series ORDER BY id').map(sanitize);
  }

  listEvents(seriesId?: number) {
    if (seriesId) {
      return this.db.all('feed', 'SELECT * FROM tour_event WHERE series_id = ? ORDER BY tid', [seriesId]).map(sanitize);
    }
    return this.db.all('feed', 'SELECT * FROM tour_event ORDER BY tid').map(sanitize);
  }

  eventDetail(tid: number) {
    const ev = this.db.get('feed', 'SELECT * FROM tour_event WHERE tid = ?', [tid]);
    if (!ev) return null;
    const matches = this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? ORDER BY id', [tid]).map(sanitize);
    const entries = this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ?', [tid]).map(sanitize);
    return { ...ev, matches, entries, matchCount: matches.length, entryCount: entries.length };
  }

  counts() {
    const series = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_series') as { cnt: number })?.cnt ?? 0;
    const events = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_event') as { cnt: number })?.cnt ?? 0;
    const matches = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_match') as { cnt: number })?.cnt ?? 0;
    const entries = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_entry') as { cnt: number })?.cnt ?? 0;
    return { series, events, matches, entries };
  }

  listMatches(tid: number, date?: string) {
    if (date) {
      return this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? AND match_date = ? ORDER BY id', [tid, date]).map(sanitize);
    }
    return this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? ORDER BY id', [tid]).map(sanitize);
  }

  listEntries(tid: number, type?: number) {
    if (type != null) {
      return this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ? AND type = ?', [tid, type]).map(sanitize);
    }
    return this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ?', [tid]).map(sanitize);
  }
}
