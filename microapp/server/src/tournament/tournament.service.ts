
import { Injectable } from '@nestjs/common';

const SERIES = [
  { id: 1, name: '全英羽毛球公开赛' }, { id: 2, name: '世界羽毛球锦标赛' },
  { id: 3, name: '中国羽毛球公开赛' }, { id: 4, name: '印尼羽毛球公开赛' },
  { id: 5, name: '马来西亚羽毛球公开赛' }, { id: 6, name: '日本羽毛球公开赛' },
  { id: 7, name: '丹麦羽毛球公开赛' }, { id: 8, name: '法国羽毛球公开赛' },
];

const EVENTS = [
  { tid: 1, series_id: 1, series_name: '全英羽毛球公开赛', year: 2026, name: '2026 全英赛', level: 'Super 1000', location: '英国伯明翰', date_start: '2026-03-10', date_end: '2026-03-15' },
  { tid: 2, series_id: 2, series_name: '世界羽毛球锦标赛', year: 2025, name: '2025 世锦赛', level: 'Championship', location: '丹麦哥本哈根', date_start: '2025-08-20', date_end: '2025-08-25' },
  { tid: 3, series_id: 3, series_name: '中国羽毛球公开赛', year: 2026, name: '2026 中国公开赛', level: 'Super 1000', location: '中国常州', date_start: '2026-09-15', date_end: '2026-09-20' },
  { tid: 4, series_id: 4, series_name: '印尼羽毛球公开赛', year: 2026, name: '2026 印尼公开赛', level: 'Super 1000', location: '印尼雅加达', date_start: '2026-06-02', date_end: '2026-06-07' },
  { tid: 5, series_id: 5, series_name: '马来西亚羽毛球公开赛', year: 2026, name: '2026 马来西亚公开赛', level: 'Super 1000', location: '马来西亚吉隆坡', date_start: '2026-01-06', date_end: '2026-01-11' },
];

const MATCHES = [
  { id: 1, tid: 1, match_date: '2026-03-15', project: 'MS', round: '决赛', player_a: '安赛龙', player_b: '石宇奇', games_a: 2, games_b: 1, sets: '21-15,18-21,21-12' },
  { id: 2, tid: 1, match_date: '2026-03-14', project: 'MS', round: '半决赛', player_a: '安赛龙', player_b: '李诗沣', games_a: 2, games_b: 0, sets: '21-18,21-16' },
  { id: 3, tid: 1, match_date: '2026-03-14', project: 'WS', round: '决赛', player_a: '安洗莹', player_b: '山口茜', games_a: 2, games_b: 1, sets: '21-19,17-21,21-14' },
];

@Injectable()
export class TournamentService {
  listSeries() { return SERIES; }
  listEvents(seriesId?: number) { return seriesId ? EVENTS.filter((e) => e.series_id === seriesId) : EVENTS; }
  eventDetail(tid: number) {
    const ev = EVENTS.find((e) => e.tid === tid);
    return ev ? { ...ev, matches: MATCHES.filter((m) => m.tid === tid), matchCount: MATCHES.filter((m) => m.tid === tid).length } : null;
  }
  counts() { return { series: SERIES.length, events: EVENTS.length, entries: 272, matches: MATCHES.length }; }
  listMatches(tid: number, date?: string) {
    let m = MATCHES.filter((m) => m.tid === tid);
    if (date) m = m.filter((m) => m.match_date === date);
    return m;
  }
}
