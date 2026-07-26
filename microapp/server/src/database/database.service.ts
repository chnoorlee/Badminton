
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import Database from 'better-sqlite3';
import * as path from 'path';

export const migrateCommunityPostSeedSchema = (database: Database.Database) => {
  const columns = database.pragma('table_info(community_post)') as Array<{ name: string }>;
  if (!columns.some((column) => column.name === 'seed_key')) {
    database.exec('ALTER TABLE community_post ADD COLUMN seed_key TEXT');
  }
  database.exec(`
    DROP INDEX IF EXISTS idx_community_post_seed;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_community_post_seed_key
      ON community_post(seed_key) WHERE seed_key IS NOT NULL;
  `);
};

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private dbFeed!: Database.Database;
  private dbBadminton!: Database.Database;

  onModuleInit() {
    const dataDir = path.resolve(__dirname, '../../data');
    this.dbFeed = new Database(path.join(dataDir, 'feed.db'));
    this.dbFeed.pragma('journal_mode = WAL');
    this.logger.log('feed.db connected');
    this.dbBadminton = new Database(path.join(dataDir, 'badminton.db'));
    this.dbBadminton.pragma('journal_mode = WAL');
    this.logger.log('badminton.db connected');
    this.initializeSchema();
  }

  private initializeSchema() {
    this.dbFeed.exec(`
      CREATE TABLE IF NOT EXISTS feed_interaction (
        user_id TEXT NOT NULL,
        content_id TEXT NOT NULL,
        liked INTEGER NOT NULL DEFAULT 0,
        favorited INTEGER NOT NULL DEFAULT 0,
        updated_ts REAL NOT NULL,
        PRIMARY KEY (user_id, content_id)
      );
      CREATE TABLE IF NOT EXISTS feed_comment (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        body TEXT NOT NULL,
        created_ts REAL NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_feed_comment_content
        ON feed_comment(content_id, created_ts DESC);
      CREATE TABLE IF NOT EXISTS tournament_reminder (
        user_id TEXT NOT NULL,
        event_id INTEGER NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        created_ts REAL NOT NULL,
        PRIMARY KEY (user_id, event_id)
      );
      CREATE TABLE IF NOT EXISTS coaching_progress (
        user_id TEXT NOT NULL,
        step_key TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        updated_ts REAL NOT NULL,
        PRIMARY KEY (user_id, step_key)
      );
      CREATE TABLE IF NOT EXISTS community_post (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        douyin_id TEXT NOT NULL DEFAULT '',
        section TEXT NOT NULL,
        content_type TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        cover_url TEXT,
        media_url TEXT,
        level TEXT NOT NULL DEFAULT '全部水平',
        tags TEXT NOT NULL DEFAULT '',
        source_route TEXT NOT NULL DEFAULT '/pages/community/index',
        reward_points INTEGER NOT NULL DEFAULT 10,
        like_count INTEGER NOT NULL DEFAULT 0,
        comment_count INTEGER NOT NULL DEFAULT 0,
        created_ts REAL NOT NULL,
        seed_key TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_community_post_section
        ON community_post(section, created_ts DESC);
      CREATE TABLE IF NOT EXISTS community_comment (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        body TEXT NOT NULL,
        created_ts REAL NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_community_comment_post
        ON community_comment(post_id, created_ts ASC);
      CREATE INDEX IF NOT EXISTS idx_community_comment_post_id
        ON community_comment(post_id, id DESC);
      CREATE TABLE IF NOT EXISTS community_message (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id TEXT NOT NULL,
        recipient_id TEXT NOT NULL,
        body TEXT NOT NULL,
        created_ts REAL NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_community_message_pair
        ON community_message(sender_id, recipient_id, created_ts ASC);
      CREATE INDEX IF NOT EXISTS idx_community_message_pair_id
        ON community_message(sender_id, recipient_id, id DESC);
      CREATE TABLE IF NOT EXISTS equipment_review (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        product_id INTEGER NOT NULL,
        user_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        score INTEGER NOT NULL,
        body TEXT NOT NULL,
        created_ts REAL NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_equipment_review_product
        ON equipment_review(category, product_id, created_ts DESC);
    `);
    migrateCommunityPostSeedSchema(this.dbFeed);

    this.dbBadminton.exec(`
      CREATE TABLE IF NOT EXISTS court_booking (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venue_id INTEGER NOT NULL,
        court_no INTEGER NOT NULL,
        book_date TEXT NOT NULL,
        slot TEXT NOT NULL,
        booker TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        user_id TEXT NOT NULL DEFAULT 'local-user',
        amount REAL NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT '待支付',
        created_ts REAL NOT NULL,
        updated_ts REAL NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS idx_booking_active_slot
        ON court_booking(venue_id, court_no, book_date, slot)
        WHERE status IN ('待支付', '已支付', '已确认');
      CREATE TABLE IF NOT EXISTS play_session (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        venue_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        play_date TEXT NOT NULL,
        slot TEXT NOT NULL,
        level TEXT NOT NULL,
        capacity INTEGER NOT NULL DEFAULT 4,
        joined INTEGER NOT NULL DEFAULT 1,
        owner_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT '招募中',
        created_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS coach_schedule (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        coach_id INTEGER NOT NULL,
        venue_id INTEGER NOT NULL,
        class_date TEXT NOT NULL,
        slot TEXT NOT NULL,
        course_name TEXT NOT NULL,
        capacity INTEGER NOT NULL DEFAULT 6,
        booked INTEGER NOT NULL DEFAULT 0,
        created_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS merchant_account (
        open_id TEXT PRIMARY KEY,
        venue_id INTEGER NOT NULL,
        role TEXT NOT NULL DEFAULT 'merchant',
        status TEXT NOT NULL DEFAULT 'active',
        created_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS booking_payment (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_id INTEGER NOT NULL UNIQUE,
        provider TEXT NOT NULL DEFAULT 'douyin',
        order_id TEXT UNIQUE,
        order_token TEXT,
        payment_ref TEXT,
        status TEXT NOT NULL DEFAULT 'created',
        created_ts REAL NOT NULL,
        updated_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS operation_run (
        job_name TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        detail TEXT NOT NULL DEFAULT '',
        updated_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS match_profile (
        user_id TEXT PRIMARY KEY,
        nickname TEXT NOT NULL,
        badminton_years REAL NOT NULL DEFAULT 0,
        level TEXT NOT NULL DEFAULT '新手',
        distance_km REAL NOT NULL DEFAULT 0,
        avatar_text TEXT NOT NULL DEFAULT '羽',
        douyin_id TEXT NOT NULL DEFAULT '',
        available INTEGER NOT NULL DEFAULT 1,
        updated_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS match_room (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id TEXT NOT NULL,
        venue_id INTEGER NOT NULL,
        capacity INTEGER NOT NULL,
        level TEXT NOT NULL,
        min_years REAL NOT NULL DEFAULT 0,
        max_years REAL NOT NULL DEFAULT 99,
        status TEXT NOT NULL DEFAULT '招募中',
        created_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS match_room_member (
        room_id INTEGER NOT NULL,
        user_id TEXT NOT NULL,
        side TEXT NOT NULL,
        seat INTEGER NOT NULL,
        joined_ts REAL NOT NULL,
        PRIMARY KEY (room_id, user_id)
      );
      CREATE TABLE IF NOT EXISTS match_invite (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id TEXT NOT NULL,
        recipient_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT '已发送',
        created_ts REAL NOT NULL
      );
      CREATE TABLE IF NOT EXISTS court_presence (
        id INTEGER PRIMARY KEY,
        venue_id INTEGER NOT NULL,
        court_no INTEGER NOT NULL,
        play_mode TEXT NOT NULL,
        side TEXT NOT NULL,
        position INTEGER NOT NULL,
        user_name TEXT NOT NULL,
        badminton_years REAL NOT NULL DEFAULT 0
      );
    `);

    const now = Date.now() / 1000;
    const communitySeeds = [
      ['coach-lin', '林教练', 'lin-coach88', '技术教学', 'video', '高远球总打不到底线？先检查这三个发力顺序', '转髋、引拍、击球点缺一不可。先做无球慢动作，再逐渐加速。', '', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', '初级', '高远球,发力,基础动作', '/pages/coaching/index', 56, 12],
      ['sugar', '阿糖', 'sugar-badminton', '训练笔记', 'note', '第一次把反手过渡球练顺了，我用的是四步法', '不要一上来追求速度：先侧身、架拍、拇指顶住、击球后回中。', '', '', '入门', '反手,过渡球,训练复盘', '/pages/coaching/index', 34, 8],
      ['gear-lab', '羽球器材实验室', 'gear-lab', '装备评价', 'article', '同一支进攻拍，26 磅与 28 磅的真实差别', '我们只比较容错、出球速度和手臂负担，不把价格当性能。', '', '', '中级', '球拍,球线,磅数', '/pages/shop/index', 89, 21],
      ['match-cut', '今日比赛切片', 'match-cut', '赛事讨论', 'video', '决胜局连续六拍防守反击，转折点在回中节奏', '看完比分更要看回合：这段最值得复盘的是防守后的第一步。', '', 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', '进阶', '比赛切片,防守,回中', '/pages/tournament/index', 112, 37],
      ['court-scout', '球馆侦察员', 'court-scout', '场馆评价', 'note', '下班后去这家馆，19:30 前空场更多', '地胶防滑和灯光都不错；本文为球友体验记录，不代表平台商业推荐。', '', '', '全部水平', '场馆,灯光,地胶', '/pages/venue/index', 28, 6],
      ['xiaoyu', '小宇练球记', 'xiaoyu-smash', '随笔吹水', 'note', '输球后我只复盘三件事', '主动失误、接发选择和体能分配。把情绪留在场上，把问题带回训练。', '', '', '中级', '复盘,心态,训练', '/pages/community/index', 47, 15],
      ['coach-zhou', '周教练', 'zhou-footwork', '技术教学', 'article', '双打轮转不是背站位：看懂谁在创造进攻', '前封后攻只是结果，真正的判断来自出球质量和搭档重心。', '', '', '高级', '双打,轮转,战术意识', '/pages/coaching/index', 76, 19],
      ['stringer', '认真穿线的老陈', 'chen-stringer', '商家评价', 'note', '怎样判断穿线师有没有认真做拍框保护', '看护线管、拉线顺序和打结位置；只陈述可观察事实，不做无依据排名。', '', '', '全部水平', '穿线,商家,客观评价', '/pages/community/index', 63, 14],
    ] as const;
    for (const [seedIndex, seed] of communitySeeds.entries()) {
      const seedKey = `community-seed-${seedIndex + 1}`;
      this.dbFeed.prepare(
        `UPDATE community_post SET seed_key = ?
         WHERE id = (
           SELECT id FROM community_post
           WHERE author_id = ? AND title = ?
           ORDER BY id ASC LIMIT 1
         ) AND seed_key IS NULL`,
      ).run(seedKey, seed[0], seed[5]);
      this.dbFeed.prepare(
        `INSERT OR IGNORE INTO community_post(
          author_id, author_name, douyin_id, section, content_type, title, body,
          cover_url, media_url, level, tags, source_route, like_count, comment_count, created_ts, seed_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(...seed, now - seedIndex * 3600, seedKey);
    }

    const profileSeeds = [
      ['local-user', '羽球用户', 1.5, '中级', 0, '羽', ''],
      ['player-xiaoyu', '小宇', 2.0, '中级', 0.6, '宇', 'xiaoyu-smash'],
      ['player-anan', '安安', 0.5, '新手', 1.1, '安', 'anan-badminton'],
      ['player-laochen', '老陈', 6.0, '高级', 1.8, '陈', 'chen-stringer'],
      ['player-momo', '沫沫', 3.0, '中级', 2.4, '沫', 'momo-court'],
      ['player-afei', '阿飞', 8.0, '高级', 3.2, '飞', 'afei-77'],
    ] as const;
    for (const profile of profileSeeds) {
      this.dbBadminton.prepare(
        `INSERT OR IGNORE INTO match_profile(
          user_id, nickname, badminton_years, level, distance_km, avatar_text, douyin_id, updated_ts
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(...profile, now);
    }

    const presenceSeeds = [
      [1, 1, 1, '双打', 'A', 1, '小宇', 2.0],
      [2, 1, 1, '双打', 'A', 2, '沫沫', 3.0],
      [3, 1, 1, '双打', 'B', 1, '老陈', 6.0],
      [4, 1, 1, '双打', 'B', 2, '阿飞', 8.0],
      [5, 1, 2, '单打', 'A', 1, '安安', 0.5],
      [6, 1, 2, '单打', 'B', 1, '周教练', 9.0],
    ] as const;
    for (const presence of presenceSeeds) {
      this.dbBadminton.prepare(
        `INSERT OR IGNORE INTO court_presence(
          id, venue_id, court_no, play_mode, side, position, user_name, badminton_years
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(...presence);
    }

    this.dbBadminton.prepare(
      `INSERT OR IGNORE INTO match_room(
        id, owner_id, venue_id, capacity, level, min_years, max_years, status, created_ts
      ) VALUES (1001, 'player-xiaoyu', 1, 4, '中级', 1, 4, '招募中', ?)`,
    ).run(now - 900);
    this.dbBadminton.prepare(
      `INSERT OR IGNORE INTO match_room_member(room_id, user_id, side, seat, joined_ts)
       VALUES (1001, 'player-xiaoyu', 'A', 1, ?)`,
    ).run(now - 900);
    this.dbBadminton.prepare(
      `INSERT OR IGNORE INTO match_room_member(room_id, user_id, side, seat, joined_ts)
       VALUES (1001, 'player-momo', 'A', 2, ?)`,
    ).run(now - 600);
    this.dbBadminton.prepare(
      `INSERT OR IGNORE INTO match_room(
        id, owner_id, venue_id, capacity, level, min_years, max_years, status, created_ts
      ) VALUES (1002, 'player-anan', 1, 2, '新手', 0, 2, '招募中', ?)`,
    ).run(now - 300);
    this.dbBadminton.prepare(
      `INSERT OR IGNORE INTO match_room_member(room_id, user_id, side, seat, joined_ts)
       VALUES (1002, 'player-anan', 'A', 1, ?)`,
    ).run(now - 300);

    if (process.env.NODE_ENV !== 'production') {
      this.dbBadminton.prepare(
        `INSERT OR IGNORE INTO merchant_account(open_id, venue_id, role, status, created_ts)
         VALUES ('local-user', 1, 'merchant', 'active', ?)`,
      ).run(Date.now() / 1000);
    }

    const bookingColumns = this.dbBadminton.pragma('table_info(court_booking)') as Array<{ name: string }>;
    const bookingColumnNames = new Set(bookingColumns.map((column) => column.name));
    if (!bookingColumnNames.has('payment_ref')) this.dbBadminton.exec('ALTER TABLE court_booking ADD COLUMN payment_ref TEXT');
    if (!bookingColumnNames.has('paid_ts')) this.dbBadminton.exec('ALTER TABLE court_booking ADD COLUMN paid_ts REAL');

    const competitionColumns = this.dbBadminton.pragma('table_info(competition)') as Array<{ name: string }>;
    if (!competitionColumns.some((column) => column.name === 'venue_id')) {
      this.dbBadminton.exec('ALTER TABLE competition ADD COLUMN venue_id INTEGER');
      this.dbBadminton.exec('UPDATE competition SET venue_id = 1 WHERE venue_id IS NULL');
    }
    const matchColumns = this.dbBadminton.pragma('table_info(game_match)') as Array<{ name: string }>;
    if (!matchColumns.some((column) => column.name === 'venue_id')) {
      this.dbBadminton.exec('ALTER TABLE game_match ADD COLUMN venue_id INTEGER');
      this.dbBadminton.exec('UPDATE game_match SET venue_id = 1 WHERE venue_id IS NULL');
    }

    const scoreColumns = this.dbBadminton.pragma('table_info(score_event)') as Array<{ name: string }>;
    const scoreColumnNames = new Set(scoreColumns.map((column) => column.name));
    if (!scoreColumnNames.has('game_no')) this.dbBadminton.exec('ALTER TABLE score_event ADD COLUMN game_no INTEGER NOT NULL DEFAULT 1');
    if (!scoreColumnNames.has('games_a')) this.dbBadminton.exec('ALTER TABLE score_event ADD COLUMN games_a INTEGER NOT NULL DEFAULT 0');
    if (!scoreColumnNames.has('games_b')) this.dbBadminton.exec('ALTER TABLE score_event ADD COLUMN games_b INTEGER NOT NULL DEFAULT 0');
  }

  all<T = Record<string, unknown>>(db: 'feed' | 'badminton', sql: string, params?: unknown[]): T[] {
    const conn = db === 'feed' ? this.dbFeed : this.dbBadminton;
    return conn.prepare(sql).all(...(params ?? [])) as T[];
  }
  get<T = Record<string, unknown>>(db: 'feed' | 'badminton', sql: string, params?: unknown[]): T | undefined {
    const conn = db === 'feed' ? this.dbFeed : this.dbBadminton;
    return conn.prepare(sql).get(...(params ?? [])) as T | undefined;
  }
  run(db: 'feed' | 'badminton', sql: string, params?: unknown[]): Database.RunResult {
    const conn = db === 'feed' ? this.dbFeed : this.dbBadminton;
    return conn.prepare(sql).run(...(params ?? []));
  }

  transaction<T>(db: 'feed' | 'badminton', work: () => T): T {
    const conn = db === 'feed' ? this.dbFeed : this.dbBadminton;
    return conn.transaction(work)();
  }
}
