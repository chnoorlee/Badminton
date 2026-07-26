import assert from 'node:assert/strict';
import test from 'node:test';
import Database from 'better-sqlite3';
import { CommunityService } from './community/community.service';
import {
  DatabaseService,
  migrateCommunityPostSeedSchema,
} from './database/database.service';
import {
  buildEquipmentDimensions,
  ShoppingService,
} from './shopping/shopping.service';
import {
  formatCommunityType,
  formatProductSubtitle,
  formatSearchPrice,
} from './search/search.service';
import {
  getSingaporeDateKey,
  getTournamentEventStatus,
} from './tournament/tournament.service';
import { VenueService } from './venue/venue.service';

void test('community seed migration permits duplicate user titles but keeps seed keys idempotent', () => {
  const database = new Database(':memory:');
  database.exec(`
    CREATE TABLE community_post (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_id TEXT NOT NULL,
      title TEXT NOT NULL
    );
    CREATE UNIQUE INDEX idx_community_post_seed ON community_post(author_id, title);
  `);

  migrateCommunityPostSeedSchema(database);

  database.prepare('INSERT INTO community_post(author_id, title) VALUES (?, ?)').run('user-1', '训练复盘');
  database.prepare('INSERT INTO community_post(author_id, title) VALUES (?, ?)').run('user-1', '训练复盘');
  database.prepare('INSERT INTO community_post(author_id, title, seed_key) VALUES (?, ?, ?)').run('seed-user', '种子', 'seed-1');
  assert.throws(
    () => database.prepare('INSERT INTO community_post(author_id, title, seed_key) VALUES (?, ?, ?)').run('seed-user-2', '另一篇', 'seed-1'),
    /UNIQUE constraint failed/,
  );

  const indexes = database.prepare("PRAGMA index_list('community_post')").all() as Array<{ name: string }>;
  assert.equal(indexes.some((index) => index.name === 'idx_community_post_seed'), false);
  assert.equal(indexes.some((index) => index.name === 'idx_community_post_seed_key'), true);
  database.close();
});

void test('match room listing uses one room query and one member query', () => {
  const calls: string[] = [];
  const database = {
    all: (_db: string, sql: string) => {
      calls.push(sql);
      if (sql.includes('FROM match_room r')) {
        return [
          { id: 1, venue_name: 'A 馆', joined: 1 },
          { id: 2, venue_name: 'B 馆', joined: 1 },
        ];
      }
      if (sql.includes('WHERE m.room_id IN')) {
        return [
          { room_id: 1, user_id: 'u1', nickname: '甲' },
          { room_id: 2, user_id: 'u2', nickname: '乙' },
        ];
      }
      throw new Error(`Unexpected SQL: ${sql}`);
    },
  } as unknown as DatabaseService;

  const rooms = new VenueService(database).matchRooms();

  assert.equal(calls.length, 2);
  assert.deepEqual(rooms.map((room) => room.members.map((member: { user_id: string }) => member.user_id)), [['u1'], ['u2']]);
});

void test('comments return the latest bounded page and an older-page cursor', () => {
  const calls: Array<{ sql: string; params?: unknown[] }> = [];
  const database = {
    get: () => ({ id: 7 }),
    all: (_db: string, sql: string, params?: unknown[]) => {
      calls.push({ sql, params });
      return [
        { id: 9, body: '最新' },
        { id: 8, body: '较早' },
        { id: 7, body: '游标之外' },
      ];
    },
  } as unknown as DatabaseService;

  const page = new CommunityService(database).comments(7, { limit: 2 });

  assert.deepEqual(page.items.map((comment) => comment.id), [8, 9]);
  assert.equal(page.nextCursor, 8);
  assert.match(calls[0].sql, /ORDER BY id DESC LIMIT \?/);
  assert.deepEqual(calls[0].params, [7, 3]);
});

void test('messages return a bounded cursor page and filter older ids', () => {
  const calls: Array<{ sql: string; params?: unknown[] }> = [];
  const database = {
    all: (_db: string, sql: string, params?: unknown[]) => {
      calls.push({ sql, params });
      return [
        { id: 12, body: '新' },
        { id: 11, body: '旧' },
        { id: 10, body: '更旧' },
      ];
    },
  } as unknown as DatabaseService;

  const page = new CommunityService(database).messages('me', 'peer', { limit: 2, beforeId: 13 });

  assert.deepEqual(page.items.map((message) => message.id), [11, 12]);
  assert.equal(page.nextCursor, 11);
  assert.match(calls[0].sql, /community_message\.id < \?/);
  assert.deepEqual(calls[0].params, ['me', 'me', 'peer', 'peer', 'me', 13, 3]);
});

void test('tournament date keys use Asia/Singapore rather than UTC', () => {
  assert.equal(getSingaporeDateKey(new Date('2026-07-25T15:59:59.000Z')), '2026-07-25');
  assert.equal(getSingaporeDateKey(new Date('2026-07-25T16:00:00.000Z')), '2026-07-26');

  assert.equal(
    getTournamentEventStatus({ date_start: '2026-07-26', date_end: '2026-07-26' }, '2026-07-26'),
    '正在进行',
  );
});

void test('equipment dimensions depend on category evidence, not price or marketplace rating', () => {
  const evidence = {
    court_type: '室内木地板/胶地',
    midsole: '缓震中底',
    outsole: '耐磨橡胶',
    wide: '宽楦',
    weight_g: 285,
    level: '进阶',
  };
  const first = buildEquipmentDimensions('shoe', { ...evidence, price: 300, rating: 3.2 });
  const second = buildEquipmentDimensions('shoe', { ...evidence, price: 1800, rating: 4.9 });

  assert.deepEqual(first, second);
  assert.equal(first.length, 6);
  assert.ok(first.every((dimension) => dimension.evidence.length > 0));
  assert.ok(first.some((dimension) => dimension.score === null));
  assert.notEqual(first[0].score, first[1].score);
});

void test('score card reports parameter evidence and excludes unsupported dimensions from the average', () => {
  const database = {
    get: (_db: string, sql: string) => {
      if (sql.includes('AVG(score)')) return { count: 0, average: 0 };
      return { id: 1, court_type: '室内胶地', outsole: '耐磨橡胶', price: 9999, rating: 5 };
    },
  } as unknown as DatabaseService;
  const card = new ShoppingService(database).scoreCard('shoe', 1);
  const supported = card.dimensions.filter((dimension) => dimension.score !== null);

  assert.equal(card.method.includes('价格'), true);
  assert.equal(card.method.includes('不参与'), true);
  assert.equal(card.evidenceCoverage, supported.length);
  assert.ok(card.overall === null || Number.isFinite(card.overall));
});

void test('community post summaries derive comment counts from stored comments', () => {
  const calls: string[] = [];
  const database = {
    all: (_db: string, sql: string) => {
      calls.push(sql);
      return [];
    },
    get: (_db: string, sql: string) => {
      calls.push(sql);
      return { id: 7, title: '训练复盘', comment_count: 0 };
    },
  } as unknown as DatabaseService;
  const service = new CommunityService(database);

  service.listPosts({});
  service.getPost(7);

  assert.equal(calls.length, 2);
  assert.ok(calls.every((sql) => /COUNT\(\*\).*community_comment/is.test(sql)));
  assert.ok(calls.every((sql) => /AS comment_count/i.test(sql)));
});

void test('racket recommendations exclude products whose price is unknown or zero', () => {
  let capturedSql = '';
  const database = {
    all: (_db: string, sql: string) => {
      capturedSql = sql;
      return [];
    },
  } as unknown as DatabaseService;

  new ShoppingService(database).recommend('进攻型', 1000);

  assert.match(capturedSql, /price > 0/i);
  assert.match(capturedSql, /price <= \?/i);
});

void test('equipment evidence uses reader-facing field labels instead of database keys', () => {
  const dimensions = buildEquipmentDimensions('racket', {
    play_style: '进攻型',
    flex: '硬',
    weight_class: '4U',
    tension_high: 29,
  });
  const evidence = dimensions.map((dimension) => dimension.evidence).join('\n');

  assert.doesNotMatch(evidence, /play_style|weight_class|tension_high|flex:/);
  assert.match(evidence, /打法定位：进攻型/);
  assert.match(evidence, /最高建议磅数：29磅/);
});

void test('search labels do not expose raw enums, unknown prices, or dangling separators', () => {
  assert.equal(formatCommunityType('video'), '视频');
  assert.equal(formatCommunityType('unknown'), '帖子');
  assert.equal(formatSearchPrice(0), '价格待核验');
  assert.equal(formatSearchPrice(899), '¥899');
  assert.equal(formatProductSubtitle('YONEX', ''), 'YONEX');
  assert.equal(formatProductSubtitle('', '天斧'), '天斧');
  assert.equal(formatProductSubtitle('YONEX', '天斧'), 'YONEX · 天斧');
});
