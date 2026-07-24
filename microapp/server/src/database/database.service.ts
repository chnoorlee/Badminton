
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import Database from 'better-sqlite3';
import * as path from 'path';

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
    `);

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
    `);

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
