
/**
 * 赛事模块 —— 从 feed.db 读取系列、赛事、对阵真实数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class TournamentService {
  constructor(private readonly db: DatabaseService) {}

  listSeries() {
    return this.db.all('feed', 'SELECT * FROM tour_series ORDER BY id');
  }

  listEvents(seriesId?: number) {
    if (seriesId) {
      return this.db.all('feed', 'SELECT * FROM tour_event WHERE series_id = ? ORDER BY tid', [seriesId]);
    }
    return this.db.all('feed', 'SELECT * FROM tour_event ORDER BY tid');
  }

  eventDetail(tid: number) {
    const ev = this.db.get('feed', 'SELECT * FROM tour_event WHERE tid = ?', [tid]);
    if (!ev) return null;
    const matches = this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? ORDER BY id', [tid]);
    const entries = this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ?', [tid]);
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
      return this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? AND match_date = ? ORDER BY id', [tid, date]);
    }
    return this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? ORDER BY id', [tid]);
  }

  listEntries(tid: number, type?: number) {
    if (type != null) {
      return this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ? AND type = ?', [tid, type]);
    }
    return this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ?', [tid]);
  }

  setReminder(eventId: number, userId = 'local-user') {
    const current = this.db.get<{ enabled: number }>(
      'feed',
      'SELECT enabled FROM tournament_reminder WHERE user_id = ? AND event_id = ?',
      [userId, eventId],
    );
    const enabled = current?.enabled ? 0 : 1;
    this.db.run(
      'feed',
      `INSERT INTO tournament_reminder(user_id, event_id, enabled, created_ts)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, event_id) DO UPDATE SET enabled = excluded.enabled`,
      [userId, eventId, enabled, Date.now() / 1000],
    );
    return { eventId, enabled: Boolean(enabled) };
  }

  reminders(userId = 'local-user') {
    return this.db.all<{ event_id: number }>(
      'feed',
      'SELECT event_id FROM tournament_reminder WHERE user_id = ? AND enabled = 1',
      [userId],
    ).map((row) => row.event_id);
  }
}
