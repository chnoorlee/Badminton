
/**
 * 赛事模块 —— 从 feed.db 读取系列、赛事、对阵真实数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

function sanitize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) out[key] = value ?? null;
  return out;
}

const stringValue = (value: unknown) => (
  typeof value === 'string' || typeof value === 'number' ? String(value) : ''
);

export const getSingaporeDateKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
};

export const getTournamentEventStatus = (event: Record<string, unknown>, today = getSingaporeDateKey()) => {
  const start = stringValue(event.date_start);
  const end = stringValue(event.date_end) || start;
  if (start) {
    if (today < start) return '即将开始';
    if (today <= end) return '正在进行';
    return '已完成';
  }
  const currentYear = Number(today.slice(0, 4));
  const year = Number(event.year) || 0;
  if (year > currentYear) return '即将开始';
  if (year < currentYear) return '已完成';
  return '日期待定';
};

@Injectable()
export class TournamentService {
  constructor(private readonly db: DatabaseService) {}

  private eventStatus(event: Record<string, unknown>) {
    return getTournamentEventStatus(event);
  }

  private decorateEvent(event: Record<string, unknown>) {
    return {
      ...event,
      status: this.eventStatus(event),
      schedule_note: event.date_start ? null : '具体日期待赛事方公布',
    };
  }

  private decorateMatch(match: Record<string, unknown>) {
    const today = getSingaporeDateKey();
    const date = stringValue(match.match_date);
    const completed = Number(match.games_a) > 0 || Number(match.games_b) > 0 || Boolean(match.sets);
    const status = completed || (date && date < today)
      ? '已完成'
      : date === today
        ? '正在进行'
        : date
          ? '即将开始'
          : '日期待定';
    return { ...match, status, replay_url: null, clip_url: null };
  }

  listSeries() {
    return this.db.all('feed', 'SELECT * FROM tour_series ORDER BY id').map(sanitize);
  }

  listEvents(seriesId?: number) {
    let events: Record<string, unknown>[];
    if (seriesId) {
      events = this.db.all('feed', 'SELECT * FROM tour_event WHERE series_id = ? ORDER BY year DESC, tid DESC', [seriesId]);
    } else {
      events = this.db.all('feed', 'SELECT * FROM tour_event ORDER BY year DESC, tid DESC');
    }
    return events.map((event) => this.decorateEvent(event));
  }

  eventDetail(tid: number) {
    const ev = this.db.get('feed', 'SELECT * FROM tour_event WHERE tid = ?', [tid]);
    if (!ev) return null;
    const matches = this.db.all<Record<string, unknown>>('feed', 'SELECT * FROM tour_match WHERE tid = ? ORDER BY match_date, match_time, id', [tid])
      .map((match) => this.decorateMatch(match));
    const entries = this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ?', [tid]);
    return { ...this.decorateEvent(ev), matches, entries, matchCount: matches.length, entryCount: entries.length };
  }

  counts() {
    const series = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_series') as { cnt: number })?.cnt ?? 0;
    const events = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_event') as { cnt: number })?.cnt ?? 0;
    const matches = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_match') as { cnt: number })?.cnt ?? 0;
    const entries = (this.db.get('feed', 'SELECT COUNT(*) as cnt FROM tour_entry') as { cnt: number })?.cnt ?? 0;
    return { series, events, matches, entries };
  }

  listMatches(tid: number, date?: string) {
    let matches: Record<string, unknown>[];
    if (date) {
      matches = this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? AND match_date = ? ORDER BY match_time, id', [tid, date]);
    } else {
      matches = this.db.all('feed', 'SELECT * FROM tour_match WHERE tid = ? ORDER BY match_date, match_time, id', [tid]);
    }
    return matches.map((match) => this.decorateMatch(match));
  }

  listEntries(tid: number, type?: number) {
    if (type != null) {
      return this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ? AND type = ?', [tid, type]).map(sanitize);
    }
    return this.db.all('feed', 'SELECT * FROM tour_entry WHERE tid = ?', [tid]).map(sanitize);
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

  listPlayers(query?: string) {
    const params: unknown[] = [];
    let where = "WHERE player_type = 'pro'";
    if (query?.trim()) {
      where += ' AND (name LIKE ? OR country LIKE ?)';
      const needle = `%${query.trim()}%`;
      params.push(needle, needle);
    }
    return this.db.all(
      'badminton',
      `SELECT id, name, country, bwf_category, bwf_rank, bwf_points
       FROM player ${where}
       ORDER BY CASE WHEN bwf_rank IS NULL THEN 1 ELSE 0 END, bwf_rank ASC, name ASC LIMIT 40`,
      params,
    );
  }

  playerDetail(name: string) {
    const normalized = decodeURIComponent(name).trim();
    const player = this.db.get<Record<string, unknown>>(
      'badminton',
      "SELECT * FROM player WHERE player_type = 'pro' AND name = ? LIMIT 1",
      [normalized],
    ) ?? { name: normalized, country: '国家/地区待核验', bwf_category: '项目待核验' };
    const needle = `%${normalized}%`;
    const matches: Record<string, unknown>[] = this.db.all<Record<string, unknown>>(
      'feed',
      `SELECT m.*, e.name AS event_name, e.series_name
       FROM tour_match m JOIN tour_event e ON e.tid = m.tid
       WHERE m.player_a LIKE ? OR m.player_b LIKE ?
       ORDER BY m.match_date DESC, m.match_time DESC LIMIT 30`,
      [needle, needle],
    ).map((match) => this.decorateMatch(match));
    const rank = Number(player.bwf_rank) || 80;
    const base = Math.max(6.2, Math.min(9.5, 9.5 - rank / 80));
    const completedMatches = matches.filter((match) => Number(match.games_a) + Number(match.games_b) > 0);
    const wins = completedMatches.filter((match) => {
      const isPlayerA = stringValue(match.player_a).includes(normalized);
      return isPlayerA
        ? Number(match.games_a) > Number(match.games_b)
        : Number(match.games_b) > Number(match.games_a);
    }).length;
    const resultAdjustment = completedMatches.length ? (wins / completedMatches.length - 0.5) * 1.2 : 0;
    const isDoubles = stringValue(player.bwf_category).includes('双');
    const score = (offset: number) => Math.round(Math.max(5.5, Math.min(9.8, base + offset + resultAdjustment)) * 10) / 10;
    return {
      player,
      matches,
      dimensions: [
        { label: '进攻威胁', score: score(0.4) },
        { label: '防守韧性', score: score(0.1) },
        { label: '移动速度', score: score(0.3) },
        { label: '网前控制', score: score(isDoubles ? 0.3 : 0) },
        { label: '稳定程度', score: score(0.2) },
        { label: '大赛表现', score: score(-0.1) },
      ],
      ratingNote: `六维分基于公开排名与 ${completedMatches.length} 场可识别赛果估算，不等同于官方技术统计。`,
    };
  }
}
