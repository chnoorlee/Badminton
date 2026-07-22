
import { Injectable } from '@nestjs/common';

const PLAYERS = [
  { id: 1, name: '张三', player_type: 'amateur', elo: 1350, match_count: 42, win_count: 28, play_style: '进攻' },
  { id: 2, name: '李四', player_type: 'amateur', elo: 1280, match_count: 35, win_count: 20, play_style: '全面' },
  { id: 3, name: '王五', player_type: 'amateur', elo: 1420, match_count: 50, win_count: 35, play_style: '进攻' },
  { id: 4, name: '赵六', player_type: 'amateur', elo: 1180, match_count: 28, win_count: 14, play_style: '防守' },
  { id: 5, name: '安赛龙', player_type: 'pro', elo: 2100, match_count: 500, win_count: 400, play_style: '进攻', country: '丹麦', bwf_rank: 1 },
  { id: 6, name: '石宇奇', player_type: 'pro', elo: 1950, match_count: 300, win_count: 220, play_style: '进攻', country: '中国', bwf_rank: 2 },
  { id: 7, name: '安洗莹', player_type: 'pro', elo: 2050, match_count: 250, win_count: 200, play_style: '全面', country: '韩国', bwf_rank: 1 },
  { id: 8, name: '山口茜', player_type: 'pro', elo: 1900, match_count: 280, win_count: 210, play_style: '防守', country: '日本', bwf_rank: 3 },
];

@Injectable()
export class RankService {
  listPlayers(kind?: string) {
    return kind ? PLAYERS.filter((p) => p.player_type === kind) : PLAYERS;
  }

  getPlayer(pid: number) {
    return PLAYERS.find((p) => p.id === pid) ?? null;
  }

  leaderboardAmateur() {
    return PLAYERS.filter((p) => p.player_type === 'amateur').sort((a, b) => b.elo - a.elo);
  }

  leaderboardPro(category?: string) {
    return PLAYERS.filter((p) => p.player_type === 'pro').sort((a, b) => b.elo - a.elo);
  }

  eloHistory(pid: number) {
    return [
      { id: 1, player_id: pid, match_id: 1, elo_before: 1300, elo_after: 1320, delta: 20, ts: Date.now() / 1000 - 86400 },
      { id: 2, player_id: pid, match_id: 2, elo_before: 1320, elo_after: 1350, delta: 30, ts: Date.now() / 1000 },
    ];
  }
}
