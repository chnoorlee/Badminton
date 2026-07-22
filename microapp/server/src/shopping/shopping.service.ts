
/**
 * 选购模块 —— 从 feed.db 读取 8 品类真实商品数据。
 */
import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

const TABLE_MAP: Record<string, string> = {
  racket: 'shop_racket', shoe: 'shop_shoe', apparel: 'shop_apparel',
  shuttle: 'shop_shuttle', string: 'shop_string', bag: 'shop_bag',
  accessory: 'shop_accessory', equipment: 'shop_equipment',
};

@Injectable()
export class ShoppingService {
  constructor(private readonly db: DatabaseService) {}

  catalog() {
    const result: Array<{ key: string; label: string; count: number }> = [];
    for (const [key, table] of Object.entries(TABLE_MAP)) {
      const row = this.db.get('feed', `SELECT COUNT(*) as cnt FROM ${table}`) as { cnt: number };
      result.push({ key, label: key, count: row?.cnt ?? 0 });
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
    return this.db.all('feed', sql, params);
  }

  getItem(category: string, id: number) {
    const table = TABLE_MAP[category];
    if (!table) return null;
    return this.db.get('feed', `SELECT * FROM ${table} WHERE id = ?`, [id]);
  }
}
