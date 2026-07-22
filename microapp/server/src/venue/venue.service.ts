
/**
 * 场馆模块 —— 从 feed.db 读取真实场馆、教练、竞赛数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

const SCORE_REASONS = [
  { key: 'smash', label: '扣杀得分' }, { key: 'drop', label: '吊球得分' },
  { key: 'net', label: '网前得分' }, { key: 'clear', label: '高远球得分' },
  { key: 'error', label: '对方失误' }, { key: 'other', label: '其他' },
];

const FORMAT_PRESETS = [
  { key: '21', label: '标准 21 分', target_points: 21, win_by: 2, cap_points: 30 },
  { key: '15', label: '15 分制', target_points: 15, win_by: 2, cap_points: 21 },
  { key: '11', label: '11 分制', target_points: 11, win_by: 2, cap_points: 15 },
];

@Injectable()
export class VenueService {
  constructor(private readonly db: DatabaseService) {}

  listCourts() {
    return this.db.all('feed', 'SELECT * FROM venue_court ORDER BY id');
  }

  getCourt(id: number) {
    return this.db.get('feed', 'SELECT * FROM venue_court WHERE id = ?', [id]);
  }

  recommendScore(court: Record<string, unknown>) {
    const maxDist = 5, maxPrice = 50;
    const distance = (court.distance_km as number) ?? 5;
    const price = (court.price_per_hour as number) ?? 50;
    const rating = (court.rating as number) ?? 3;
    const proximity = 1 - distance / maxDist;
    const value = 1 - price / maxPrice;
    return +(rating / 5 * 0.42 + proximity * 0.34 + value * 0.24).toFixed(2);
  }

  listWithScores() {
    const courts = this.listCourts();
    return courts.map((c) => ({ ...c, recommendScore: this.recommendScore(c) }))
      .sort((a, b) => (b.recommendScore) - (a.recommendScore));
  }

  floor() {
    return this.db.all('feed', 'SELECT * FROM court_unit ORDER BY no');
  }

  summary() {
    const units = this.db.all<{ status: string }>('feed', 'SELECT status FROM court_unit');
    return {
      total: units.length,
      in_use: units.filter((u) => u.status === '使用中').length,
      free: units.filter((u) => u.status === '空闲').length,
    };
  }

  meta() {
    return {
      score_reasons: SCORE_REASONS,
      format_presets: FORMAT_PRESETS,
      best_of_options: [{ key: 1, label: '1 局' }, { key: 3, label: '3 局 2 胜' }, { key: 5, label: '5 局 3 胜' }],
      court_states: [
        { key: '空闲', color: '#22E0A1' }, { key: '使用中', color: '#FF2D2D' },
        { key: '已预定', color: '#FFD24A' }, { key: '训练', color: '#38bdf8' }, { key: '竞赛', color: '#c07bff' },
      ],
    };
  }

  coaches() {
    return this.db.all('feed', 'SELECT * FROM coach ORDER BY id');
  }

  competitions() {
    return this.db.all('feed', 'SELECT * FROM competition ORDER BY id');
  }

  completedMatches(limit = 30) {
    return this.db.all('feed',
      'SELECT * FROM game_match WHERE status = ? ORDER BY id DESC LIMIT ?', ['结束', limit]);
  }

  setCourtStatus(id: number, status: string, note: string) {
    this.db.run('feed', 'UPDATE court_unit SET status = ?, note = ?, updated_ts = ? WHERE id = ?',
      [status, note, Date.now() / 1000, id]);
    return this.db.get('feed', 'SELECT * FROM court_unit WHERE id = ?', [id]);
  }

  /** 跨馆聚合：各球馆的教练 + 场地空闲情况 */
  venuesOverview() {
    const courts = this.db.all('feed', 'SELECT * FROM venue_court');
    const coaches = this.db.all('feed', 'SELECT * FROM coach');
    return courts.map((c) => ({
      ...c,
      coachCount: coaches.filter((co) => (co).venue_id === c.id).length,
    }));
  }
}
