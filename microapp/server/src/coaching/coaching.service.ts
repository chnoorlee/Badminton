
/**
 * 教学模块 —— 从 feed.db 读取教练视频数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class CoachingService {
  constructor(private readonly db: DatabaseService) {}

  taxonomy() {
    const videos = this.db.all('feed', 'SELECT category, level FROM coaching_video');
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
    return this.db.all('feed', sql, params);
  }

  video(id: number) {
    return this.db.get('feed', 'SELECT * FROM coaching_video WHERE id = ?', [id]);
  }

  plan(level = '初级', userId = 'local-user') {
    const templates = [
      { key: `${level}-warmup`, day: 1, title: '脚步热身与握拍', minutes: 15, focus: '建立稳定准备姿势' },
      { key: `${level}-clear`, day: 2, title: '高远球重复练习', minutes: 25, focus: '完整引拍与击球点' },
      { key: `${level}-net`, day: 3, title: '网前控制训练', minutes: 20, focus: '拍面与手指发力' },
      { key: `${level}-footwork`, day: 4, title: '六点步法组合', minutes: 25, focus: '启动、回中与节奏' },
      { key: `${level}-game`, day: 5, title: '半场限制对抗', minutes: 30, focus: '把动作带入实战' },
    ];
    const progress = this.db.all<{ step_key: string; completed: number }>(
      'feed',
      'SELECT step_key, completed FROM coaching_progress WHERE user_id = ?',
      [userId],
    );
    const progressMap = new Map(progress.map((item) => [item.step_key, Boolean(item.completed)]));
    return templates.map((item) => ({ ...item, completed: progressMap.get(item.key) ?? false }));
  }

  toggleProgress(stepKey: string, userId = 'local-user') {
    const current = this.db.get<{ completed: number }>(
      'feed',
      'SELECT completed FROM coaching_progress WHERE user_id = ? AND step_key = ?',
      [userId, stepKey],
    );
    const completed = current?.completed ? 0 : 1;
    this.db.run(
      'feed',
      `INSERT INTO coaching_progress(user_id, step_key, completed, updated_ts)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, step_key) DO UPDATE SET completed = excluded.completed, updated_ts = excluded.updated_ts`,
      [userId, stepKey, completed, Date.now() / 1000],
    );
    return { stepKey, completed: Boolean(completed) };
  }
}
