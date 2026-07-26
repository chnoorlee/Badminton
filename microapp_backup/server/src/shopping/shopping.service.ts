
/**
 * 选购模块 —— 从 feed.db 读取 8 品类真实商品数据。
 * NULL 字段统一返回 null，前端做空值兜底。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

const TABLE_MAP: Record<string, string> = {
  racket: 'shop_racket', shoe: 'shop_shoe', apparel: 'shop_apparel',
  shuttle: 'shop_shuttle', string: 'shop_string', bag: 'shop_bag',
  accessory: 'shop_accessory', equipment: 'shop_equipment',
};

const LABEL_MAP: Record<string, string> = {
  racket: '球拍', shoe: '球鞋', apparel: '服装', shuttle: '羽毛球',
  string: '球线', bag: '球包', accessory: '配件', equipment: '器材',
};

/** NULL → null 转换，保证前端不崩溃 */
function sanitize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    out[k] = v ?? null;
  }
  return out;
}

@Injectable()
export class ShoppingService {
  constructor(private readonly db: DatabaseService) {}

  catalog() {
    const result: Array<{ key: string; label: string; count: number }> = [];
    for (const [key, table] of Object.entries(TABLE_MAP)) {
      const row = this.db.get<{ cnt: number }>('feed', `SELECT COUNT(*) as cnt FROM ${table}`);
      result.push({ key, label: LABEL_MAP[key] ?? key, count: row?.cnt ?? 0 });
    }
    return result;
  }

  listItems(category: string, brand?: string, series?: string, priceMax?: number) {
    const table = TABLE_MAP[category];
    if (!table) return [];
    let sql = `SELECT * FROM ${table} WHERE 1=1`;
    const params: unknown[] = [];
    if (brand) { sql += ' AND brand = ?'; params.push(brand); }
    if (series) { sql += ' AND series = ?'; params.push(series); }
    if (priceMax) { sql += ' AND price <= ?'; params.push(priceMax); }
    sql += ' ORDER BY id';
    return this.db.all('feed', sql, params).map(sanitize);
  }

  getItem(category: string, id: number) {
    const table = TABLE_MAP[category];
    if (!table) return null;
    const row = this.db.get('feed', `SELECT * FROM ${table} WHERE id = ?`, [id]);
    return row ? sanitize(row) : null;
  }
}
