import type { RowDataPacket } from 'mysql2/promise';
import { getConnection } from '../lib/db';
import type { HoroscopeLuckySnapshotJson, LuckyPoolEntry } from './lucky-pools';

export type { HoroscopeLuckySnapshotJson, LuckyPoolEntry, LuckySnapshotParsed } from './lucky-pools';

/** 每日运势记录 */
export interface HoroscopeRecord extends RowDataPacket {
  id: number;
  openid: string;
  constellation: string;
  date: string;
  summary: string | null;
  love_score: number;
  career_score: number;
  wealth_score: number;
  study_score: number;
  social_score: number;
  suitable: string | null;
  unsuitable: string | null;
  lucky_item: string | null;
  /** 幸运快照：lucky_items(2)+direction+time；历史数据可能为含 4 项的数组 */
  lucky_things_json: string | HoroscopeLuckySnapshotJson | LuckyPoolEntry[] | null;
  lucky_time: string | null;
  lucky_direction: string | null;
  love_desc: string | null;
  career_desc: string | null;
  wealth_desc: string | null;
  love_trend: string | null;
  career_trend: string | null;
  wealth_trend: string | null;
  love_tag: string | null;
  career_tag: string | null;
  wealth_tag: string | null;
  created_at: string;
  updated_at: string;
}

/** 用户星座记录 */
export interface UserConstellationRecord extends RowDataPacket {
  id: number;
  openid: string;
  constellation: string;
  created_at: string;
  updated_at: string;
}

export interface SaveDailyHoroscopeInput {
  openid: string;
  constellation: string;
  date: string;
  summary: string;
  love_score: number;
  career_score: number;
  wealth_score: number;
  study_score: number;
  social_score: number;
  suitable: string;
  unsuitable: string;
  lucky_item: string;
  /** JSON.stringify(HoroscopeLuckySnapshotJson) */
  lucky_things_json: string;
  lucky_time: string;
  lucky_direction: string;
  love_desc: string;
  career_desc: string;
  wealth_desc: string;
  love_trend: string;
  career_trend: string;
  wealth_trend: string;
  love_tag: string;
  career_tag: string;
  wealth_tag: string;
}

/**
 * 获取用户星座信息。
 */
export async function getUserConstellation(openid: string): Promise<UserConstellationRecord | null> {
  try {
    const pool = await getConnection();
    const [rows] = await pool.execute<UserConstellationRecord[]>(
      'SELECT * FROM user_constellation WHERE openid = ? LIMIT 1',
      [openid],
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error: unknown) {
    console.error('[ERROR] 获取用户星座信息失败:', error);
    return null;
  }
}

/**
 * 保存或更新用户星座信息。
 */
export async function saveUserConstellation(openid: string, constellation: string): Promise<boolean> {
  try {
    const pool = await getConnection();
    await pool.execute(
      `INSERT INTO user_constellation (openid, constellation)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE constellation = ?, updated_at = CURRENT_TIMESTAMP`,
      [openid, constellation, constellation],
    );
    return true;
  } catch (error: unknown) {
    console.error('[ERROR] 保存用户星座信息失败:', error);
    return false;
  }
}

/**
 * 获取指定用户某日的运势。
 */
export async function getDailyHoroscope(
  openid: string,
  constellation: string,
  date: string,
): Promise<HoroscopeRecord | null> {
  try {
    const pool = await getConnection();
    const [rows] = await pool.execute<HoroscopeRecord[]>(
      'SELECT * FROM daily_horoscope WHERE openid = ? AND constellation = ? AND date = ? LIMIT 1',
      [openid, constellation, date],
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error: unknown) {
    console.error('[ERROR] 获取每日运势失败:', error);
    return null;
  }
}

/**
 * 保存每日运势。
 */
export async function saveDailyHoroscope(data: SaveDailyHoroscopeInput): Promise<boolean> {
  try {
    const pool = await getConnection();
    await pool.execute(
      `INSERT INTO daily_horoscope
       (openid, constellation, date, summary, love_score, career_score, wealth_score, study_score, social_score, suitable, unsuitable, lucky_item, lucky_things_json, lucky_time, lucky_direction, love_desc, career_desc, wealth_desc, love_trend, career_trend, wealth_trend, love_tag, career_tag, wealth_tag)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CAST(? AS JSON), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       summary = VALUES(summary),
       love_score = VALUES(love_score),
       career_score = VALUES(career_score),
       wealth_score = VALUES(wealth_score),
       study_score = VALUES(study_score),
       social_score = VALUES(social_score),
       suitable = VALUES(suitable),
       unsuitable = VALUES(unsuitable),
       lucky_item = VALUES(lucky_item),
       lucky_things_json = VALUES(lucky_things_json),
       lucky_time = VALUES(lucky_time),
       lucky_direction = VALUES(lucky_direction),
       love_desc = VALUES(love_desc),
       career_desc = VALUES(career_desc),
       wealth_desc = VALUES(wealth_desc),
       love_trend = VALUES(love_trend),
       career_trend = VALUES(career_trend),
       wealth_trend = VALUES(wealth_trend),
       love_tag = VALUES(love_tag),
       career_tag = VALUES(career_tag),
       wealth_tag = VALUES(wealth_tag),
       updated_at = CURRENT_TIMESTAMP`,
      [
        data.openid,
        data.constellation,
        data.date,
        data.summary,
        data.love_score,
        data.career_score,
        data.wealth_score,
        data.study_score,
        data.social_score,
        data.suitable,
        data.unsuitable,
        data.lucky_item,
        data.lucky_things_json,
        data.lucky_time,
        data.lucky_direction,
        data.love_desc,
        data.career_desc,
        data.wealth_desc,
        data.love_trend,
        data.career_trend,
        data.wealth_trend,
        data.love_tag,
        data.career_tag,
        data.wealth_tag,
      ],
    );
    return true;
  } catch (error: unknown) {
    console.error('[ERROR] 保存每日运势失败:', error);
    return false;
  }
}

/**
 * 获取用户星座的历史运势列表。
 */
export async function getHoroscopeHistory(
  openid: string,
  page: number = 1,
  pageSize: number = 30,
): Promise<HoroscopeRecord[]> {
  try {
    const pool = await getConnection();
    const limit = Math.max(1, pageSize);
    const offset = Math.max(0, page - 1) * limit;
    const [rows] = await pool.execute<HoroscopeRecord[]>(
      'SELECT * FROM daily_horoscope WHERE openid = ? ORDER BY date DESC LIMIT ? OFFSET ?',
      [openid, limit, offset],
    );
    return rows;
  } catch (error: unknown) {
    console.error('[ERROR] 获取运势历史失败:', error);
    return [];
  }
}

export async function getPublicDailyHoroscope(
  constellation: string,
  date: string,
): Promise<HoroscopeRecord | null> {
  try {
    const pool = await getConnection();
    const [rows] = await pool.execute<HoroscopeRecord[]>(
      'SELECT * FROM daily_horoscope WHERE constellation = ? AND date = ? ORDER BY updated_at DESC LIMIT 1',
      [constellation, date],
    );
    return rows.length > 0 ? rows[0] : null;
  } catch (error: unknown) {
    console.error('[ERROR] 获取公开运势失败:', error);
    return null;
  }
}
