
/**
 * 教学模块 —— 从 feed.db 读取教练视频数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

function sanitize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) { out[k] = v ?? null; }
  return out;
}

@Injectable()
export class CoachingService {
  constructor(private readonly db: DatabaseService) {}

  taxonomy() {
    const videos = this.db.all('feed', 'SELECT category, level FROM coaching_video').map(sanitize);
    const cats = [...new Set(videos.map((v) => v.category).filter(Boolean))];
    const levels = [...new Set(videos.map((v) => v.level).filter(Boolean))];
    const counts: Record<string, number> = {};
    cats.forEach((c: string) => { counts[c] = videos.filter((v) => v.category === c).length; });
    return { categories: cats, levels, counts };
  }

  listVideos(category?: string, level?: string) {
    let sql = 'SELECT * FROM coaching_video WHERE 1=1';
    const params: unknown[] = [];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    if (level) { sql += ' AND level = ?'; params.push(level); }
    sql += ' ORDER BY id';
    return this.db.all('feed', sql, params).map(sanitize);
  }
}
