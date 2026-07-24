import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

interface BwfRankingRow {
  bwf_id?: string;
  name?: string;
  rank?: number;
  bwf_rank?: number;
  points?: number;
  bwf_points?: number;
  category?: string;
  bwf_category?: string;
  country?: string;
}

@Injectable()
export class OperationsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(OperationsService.name);
  private maintenanceTimer?: NodeJS.Timeout;
  private rankingTimer?: NodeJS.Timeout;

  constructor(private readonly db: DatabaseService) {}

  onModuleInit() {
    void this.runMaintenance();
    const maintenanceMs = Math.max(60_000, Number(process.env.MAINTENANCE_INTERVAL_MS) || 10 * 60_000);
    this.maintenanceTimer = setInterval(() => void this.runMaintenance(), maintenanceMs);
    this.maintenanceTimer.unref();

    if (process.env.BWF_RANKINGS_SYNC_URL) {
      void this.syncBwfRankings();
      const rankingMs = Math.max(10 * 60_000, Number(process.env.BWF_SYNC_INTERVAL_MS) || 6 * 60 * 60_000);
      this.rankingTimer = setInterval(() => void this.syncBwfRankings(), rankingMs);
      this.rankingTimer.unref();
    } else {
      this.recordRun('bwf-ranking-sync', 'disabled', 'BWF_RANKINGS_SYNC_URL 未配置，保留数据库快照');
    }
  }

  onModuleDestroy() {
    if (this.maintenanceTimer) clearInterval(this.maintenanceTimer);
    if (this.rankingTimer) clearInterval(this.rankingTimer);
  }

  status() {
    return this.db.all('badminton', 'SELECT * FROM operation_run ORDER BY job_name');
  }

  async runMaintenance() {
    try {
      const now = Date.now() / 1000;
      const lockMinutes = Math.max(5, Number(process.env.PAYMENT_LOCK_MINUTES) || 15);
      const expired = this.db.run(
        'badminton',
        "UPDATE court_booking SET status = '已取消', updated_ts = ? WHERE status = '待支付' AND created_ts < ?",
        [now, now - lockMinutes * 60],
      ).changes;
      this.db.run(
        'badminton',
        "UPDATE booking_payment SET status = 'expired', updated_ts = ? WHERE status = 'created' AND booking_id IN (SELECT id FROM court_booking WHERE status = '已取消')",
        [now],
      );
      const today = new Date().toISOString().slice(0, 10);
      const closedSessions = this.db.run(
        'badminton',
        "UPDATE play_session SET status = '已结束' WHERE status = '招募中' AND play_date < ?",
        [today],
      ).changes;
      this.recordRun('maintenance', 'ok', `expired_bookings=${expired};closed_sessions=${closedSessions}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.recordRun('maintenance', 'error', message);
      this.logger.error(`Maintenance failed: ${message}`);
    }
  }

  async syncBwfRankings() {
    const url = process.env.BWF_RANKINGS_SYNC_URL;
    if (!url) return;
    try {
      const response = await fetch(url, {
        headers: process.env.BWF_RANKINGS_API_KEY
          ? { Authorization: `Bearer ${process.env.BWF_RANKINGS_API_KEY}` }
          : undefined,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json() as BwfRankingRow[] | { players?: BwfRankingRow[] };
      const rows = Array.isArray(payload) ? payload : payload.players;
      if (!Array.isArray(rows)) throw new Error('排名接口返回格式无效');

      let updated = 0;
      this.db.transaction('badminton', () => {
        for (const item of rows) {
          const name = item.name?.trim();
          const category = (item.bwf_category || item.category || '').trim();
          const rank = Number(item.bwf_rank ?? item.rank);
          if (!name || !category || !Number.isFinite(rank) || rank <= 0) continue;
          const points = Number(item.bwf_points ?? item.points) || 0;
          const byId = item.bwf_id
            ? this.db.get<{ id: number }>('badminton', 'SELECT id FROM player WHERE bwf_id = ?', [item.bwf_id])
            : undefined;
          const existing = byId || this.db.get<{ id: number }>(
            'badminton',
            "SELECT id FROM player WHERE player_type = 'pro' AND name = ? AND bwf_category = ?",
            [name, category],
          );
          const now = Date.now() / 1000;
          if (existing) {
            this.db.run(
              'badminton',
              'UPDATE player SET bwf_id = COALESCE(?, bwf_id), bwf_rank = ?, bwf_points = ?, country = ?, updated_ts = ? WHERE id = ?',
              [item.bwf_id || null, rank, points, item.country || '', now, existing.id],
            );
          } else {
            const next = this.db.get<{ id: number }>('badminton', 'SELECT COALESCE(MAX(id), 0) + 1 AS id FROM player');
            this.db.run(
              'badminton',
              `INSERT INTO player(id, name, player_type, elo, match_count, win_count, play_style,
                 bwf_id, bwf_rank, bwf_points, bwf_category, country, created_ts, updated_ts)
               VALUES (?, ?, 'pro', 0, 0, 0, '', ?, ?, ?, ?, ?, ?, ?)`,
              [next?.id || 1, name, item.bwf_id || null, rank, points, category, item.country || '', now, now],
            );
          }
          updated += 1;
        }
      });
      this.recordRun('bwf-ranking-sync', 'ok', `updated=${updated}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.recordRun('bwf-ranking-sync', 'error', message);
      this.logger.error(`BWF sync failed: ${message}`);
    }
  }

  private recordRun(jobName: string, status: string, detail: string) {
    this.db.run(
      'badminton',
      `INSERT INTO operation_run(job_name, status, detail, updated_ts) VALUES (?, ?, ?, ?)
       ON CONFLICT(job_name) DO UPDATE SET status = excluded.status, detail = excluded.detail, updated_ts = excluded.updated_ts`,
      [jobName, status, detail, Date.now() / 1000],
    );
  }
}
