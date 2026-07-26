import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

interface CreatePostInput {
  authorId: string;
  authorName?: string;
  douyinId?: string;
  section?: string;
  contentType?: string;
  title?: string;
  body?: string;
  mediaUrl?: string;
  level?: string;
  tags?: string;
  sourceRoute?: string;
}

interface CursorPageOptions {
  limit?: number;
  beforeId?: number;
}

const pageLimit = (value?: number) => Math.max(1, Math.min(Number(value) || 20, 50));

const cursorPage = <T extends { id: number }>(rows: T[], limit: number) => {
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit).reverse();
  return {
    items,
    nextCursor: hasMore && items.length ? Number(items[0].id) : null,
  };
};

const SECTION_ROUTES: Record<string, string> = {
  技术教学: '/pages/coaching/index',
  训练笔记: '/pages/coaching/index',
  商品评价: '/pages/shop/index',
  装备评价: '/pages/shop/index',
  商家评价: '/pages/shop/index',
  赛事讨论: '/pages/tournament/index',
  场馆评价: '/pages/venue/index',
};

@Injectable()
export class CommunityService {
  constructor(private readonly db: DatabaseService) {}

  listPosts(options: {
    section?: string;
    contentType?: string;
    level?: string;
    query?: string;
    scope?: string;
    limit?: number;
  }) {
    const where: string[] = [];
    const params: unknown[] = [];
    if (options.scope === 'technique') {
      where.push("section IN ('技术教学', '训练笔记')");
    } else if (options.section) {
      where.push('section = ?');
      params.push(options.section);
    }
    if (options.contentType) {
      where.push('content_type = ?');
      params.push(options.contentType);
    }
    if (options.level && options.level !== '全部水平') {
      where.push("(level = ? OR level = '全部水平')");
      params.push(options.level);
    }
    if (options.query?.trim()) {
      where.push('(title LIKE ? OR body LIKE ? OR tags LIKE ?)');
      const needle = `%${options.query.trim()}%`;
      params.push(needle, needle, needle);
    }
    const limit = Math.max(1, Math.min(Number(options.limit) || 40, 100));
    return this.db.all(
      'feed',
      `SELECT community_post.*,
        (SELECT COUNT(*) FROM community_comment
         WHERE community_comment.post_id = community_post.id) AS comment_count
       FROM community_post
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY created_ts DESC LIMIT ?`,
      [...params, limit],
    );
  }

  getPost(id: number) {
    const post = this.db.get(
      'feed',
      `SELECT community_post.*,
        (SELECT COUNT(*) FROM community_comment
         WHERE community_comment.post_id = community_post.id) AS comment_count
       FROM community_post WHERE id = ?`,
      [id],
    );
    if (!post) throw new NotFoundException('帖子不存在');
    return post;
  }

  createPost(input: CreatePostInput) {
    const title = input.title?.trim();
    const body = input.body?.trim();
    if (!title || !body) throw new BadRequestException('标题和正文不能为空');
    const allowedTypes = new Set(['note', 'article', 'video']);
    const contentType = allowedTypes.has(input.contentType || '') ? input.contentType! : 'note';
    const section = input.section?.trim() || '随笔吹水';
    const result = this.db.run(
      'feed',
      `INSERT INTO community_post(
        author_id, author_name, douyin_id, section, content_type, title, body,
        media_url, level, tags, source_route, reward_points, created_ts
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 10, ?)`,
      [
        input.authorId,
        input.authorName?.trim() || '羽球用户',
        input.douyinId?.trim() || '',
        section,
        contentType,
        title,
        body,
        input.mediaUrl?.trim() || null,
        input.level?.trim() || '全部水平',
        input.tags?.trim() || '',
        SECTION_ROUTES[section] || '/pages/community/index',
        Date.now() / 1000,
      ],
    );
    return this.getPost(Number(result.lastInsertRowid));
  }

  likePost(id: number) {
    this.getPost(id);
    this.db.run('feed', 'UPDATE community_post SET like_count = like_count + 1 WHERE id = ?', [id]);
    return this.getPost(id);
  }

  comments(postId: number, options: CursorPageOptions = {}) {
    this.getPost(postId);
    const limit = pageLimit(options.limit);
    const beforeId = Number(options.beforeId);
    const hasCursor = Number.isInteger(beforeId) && beforeId > 0;
    const rows = this.db.all<Record<string, unknown> & { id: number }>(
      'feed',
      `SELECT * FROM community_comment
       WHERE post_id = ? ${hasCursor ? 'AND id < ?' : ''}
       ORDER BY id DESC LIMIT ?`,
      hasCursor ? [postId, beforeId, limit + 1] : [postId, limit + 1],
    );
    return cursorPage(rows, limit);
  }

  addComment(postId: number, userId: string, authorName: string | undefined, bodyValue: string | undefined) {
    this.getPost(postId);
    const body = bodyValue?.trim();
    if (!body) throw new BadRequestException('评论不能为空');
    const result = this.db.run(
      'feed',
      `INSERT INTO community_comment(post_id, user_id, author_name, body, created_ts)
       VALUES (?, ?, ?, ?, ?)`,
      [postId, userId, authorName?.trim() || '羽球用户', body, Date.now() / 1000],
    );
    this.db.run('feed', 'UPDATE community_post SET comment_count = comment_count + 1 WHERE id = ?', [postId]);
    return this.db.get('feed', 'SELECT * FROM community_comment WHERE id = ?', [Number(result.lastInsertRowid)]);
  }

  rewards(userId: string) {
    const posts = this.db.get<{ count: number; points: number }>(
      'feed',
      'SELECT COUNT(*) AS count, COALESCE(SUM(reward_points), 0) AS points FROM community_post WHERE author_id = ?',
      [userId],
    ) ?? { count: 0, points: 0 };
    const comments = this.db.get<{ count: number }>(
      'feed',
      'SELECT COUNT(*) AS count FROM community_comment WHERE user_id = ?',
      [userId],
    )?.count ?? 0;
    const points = posts.points + comments * 2;
    return {
      points,
      postCount: posts.count,
      commentCount: comments,
      nextLevelAt: Math.ceil((points + 1) / 100) * 100,
      rules: [
        { action: '发布优质帖子', points: 10 },
        { action: '参与有效讨论', points: 2 },
        { action: '恶意灌水或搬运', points: -20 },
      ],
    };
  }

  messages(userId: string, peerId: string, options: CursorPageOptions = {}) {
    const limit = pageLimit(options.limit);
    const beforeId = Number(options.beforeId);
    const hasCursor = Number.isInteger(beforeId) && beforeId > 0;
    const rows = this.db.all<Record<string, unknown> & { id: number }>(
      'feed',
      `SELECT *, CASE WHEN sender_id = ? THEN 1 ELSE 0 END AS is_mine FROM community_message
       WHERE ((sender_id = ? AND recipient_id = ?)
          OR (sender_id = ? AND recipient_id = ?))
          ${hasCursor ? 'AND community_message.id < ?' : ''}
       ORDER BY community_message.id DESC LIMIT ?`,
      hasCursor
        ? [userId, userId, peerId, peerId, userId, beforeId, limit + 1]
        : [userId, userId, peerId, peerId, userId, limit + 1],
    );
    return cursorPage(rows, limit);
  }

  sendMessage(userId: string, peerId: string, bodyValue: string | undefined) {
    const body = bodyValue?.trim();
    if (!body) throw new BadRequestException('消息不能为空');
    const result = this.db.run(
      'feed',
      'INSERT INTO community_message(sender_id, recipient_id, body, created_ts) VALUES (?, ?, ?, ?)',
      [userId, peerId, body, Date.now() / 1000],
    );
    return this.db.get('feed', 'SELECT * FROM community_message WHERE id = ?', [Number(result.lastInsertRowid)]);
  }
}
