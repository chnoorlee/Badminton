
/**
 * 场馆模块 —— 复制自 Badminton 项目 rebuild/server/app/venue_routes.py + venue_repo.py。
 * 提供场馆列表、场地状态、教练、竞赛、对局计分等 API。
 */
import { Injectable } from '@nestjs/common';

// ── 种子数据（与 Badminton feed.db 对齐）──
const COURTS = [
  { id: 1, name: '星跃羽毛球中心', status: 'open', price_per_hour: 25, tags: '空调,淋浴', distance_km: 1.2, rating: 4.8, avg_rank: 1350, open_slot: '19:00-21:00' },
  { id: 2, name: '蓝天运动馆', status: 'open', price_per_hour: 35, tags: '专业地板,停车', distance_km: 2.8, rating: 4.5, avg_rank: 1100, open_slot: '20:00-22:00' },
  { id: 3, name: '飞扬羽毛球馆', status: 'open', price_per_hour: 20, tags: '地铁口,新风', distance_km: 3.5, rating: 4.2, avg_rank: 980, open_slot: '18:00-20:00' },
  { id: 4, name: '奥体中心', status: 'open', price_per_hour: 50, tags: '赛事级,停车', distance_km: 5.0, rating: 4.9, avg_rank: 1600, open_slot: '19:00-21:00' },
  { id: 5, name: '社区运动中心', status: 'open', price_per_hour: 15, tags: '平价', distance_km: 0.8, rating: 3.8, avg_rank: 800, open_slot: '全天' },
  { id: 6, name: '大学城体育馆', status: 'open', price_per_hour: 10, tags: '学生价,多场地', distance_km: 4.2, rating: 4.0, avg_rank: 900, open_slot: '14:00-18:00' },
  { id: 7, name: '永盛运动汇', status: 'open', price_per_hour: 30, tags: '恒温,洗浴', distance_km: 1.8, rating: 4.6, avg_rank: 1200, open_slot: '19:00-22:00' },
];

const COACHES = [
  { id: 1, name: '张教练', level: '高级', specialty: '青少年培训', phone: '138****1234', status: '在职', venue_id: 1 },
  { id: 2, name: '李教练', level: '中级', specialty: '成人提高', phone: '139****5678', status: '在职', venue_id: 1 },
  { id: 3, name: '王教练', level: '高级', specialty: '竞技训练', phone: '137****9012', status: '在职', venue_id: 4 },
];

const SCORE_REASONS = [
  { key: 'smash', label: '扣杀得分' },
  { key: 'drop', label: '吊球得分' },
  { key: 'net', label: '网前得分' },
  { key: 'clear', label: '高远球得分' },
  { key: 'error', label: '对方失误' },
  { key: 'other', label: '其他' },
];

const FORMAT_PRESETS = [
  { key: '21', label: '标准 21 分', target_points: 21, win_by: 2, cap_points: 30 },
  { key: '15', label: '15 分制', target_points: 15, win_by: 2, cap_points: 21 },
  { key: '11', label: '11 分制', target_points: 11, win_by: 2, cap_points: 15 },
];

const COURT_UNITS = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1, venue_id: 1, no: i + 1,
  status: i < 3 ? '使用中' : i < 5 ? '已预定' : '空闲',
  note: '', updated_ts: Date.now() / 1000,
}));

@Injectable()
export class VenueService {
  listCourts() { return COURTS; }

  getCourt(id: number) { return COURTS.find((c) => c.id === id) ?? null; }

  recommendScore(court: typeof COURTS[0]) {
    const maxDist = 5, maxPrice = 50;
    const proximity = 1 - court.distance_km / maxDist;
    const value = 1 - court.price_per_hour / maxPrice;
    return +(court.rating / 5 * 0.42 + proximity * 0.34 + value * 0.24).toFixed(2);
  }

  listWithScores() {
    return COURTS.map((c) => ({ ...c, recommendScore: this.recommendScore(c) }))
      .sort((a, b) => b.recommendScore - a.recommendScore);
  }

  // 场馆端
  floor() { return COURT_UNITS; }

  summary() {
    return {
      total: COURT_UNITS.length,
      in_use: COURT_UNITS.filter((u) => u.status === '使用中').length,
      free: COURT_UNITS.filter((u) => u.status === '空闲').length,
    };
  }

  meta() {
    return {
      score_reasons: SCORE_REASONS,
      format_presets: FORMAT_PRESETS,
      best_of_options: [{ key: 1, label: '1 局' }, { key: 3, label: '3 局 2 胜' }, { key: 5, label: '5 局 3 胜' }],
      court_states: [
        { key: '空闲', color: '#22E0A1' },
        { key: '使用中', color: '#FF2D2D' },
        { key: '已预定', color: '#FFD24A' },
        { key: '训练', color: '#38bdf8' },
        { key: '竞赛', color: '#c07bff' },
      ],
    };
  }

  coaches() { return COACHES; }

  competitions() {
    return [
      { id: 1, name: '周末双打赛', category: '双打', target_points: 21, status: '报名中', start_time: '2026-07-26 14:00', registered: 12 },
      { id: 2, name: '周中单打挑战', category: '单打', target_points: 15, status: '进行中', start_time: '2026-07-23 19:00', registered: 8 },
    ];
  }

  completedMatches() {
    return [
      { id: 1, side_a: '张三', side_b: '李四', score_a: 21, score_b: 18, status: '结束', winner: '张三' },
      { id: 2, side_a: '王五', side_b: '赵六', score_a: 15, score_b: 21, status: '结束', winner: '赵六' },
    ];
  }

  setCourtStatus(id: number, status: string, note: string) {
    const unit = COURT_UNITS.find((u) => u.id === id);
    if (unit) { unit.status = status; unit.note = note; unit.updated_ts = Date.now() / 1000; }
    return unit ?? null;
  }
}
