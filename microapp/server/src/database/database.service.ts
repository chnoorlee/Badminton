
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
}
