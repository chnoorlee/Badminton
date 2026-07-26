
/**
 * 选购模块 —— 从 feed.db 读取 8 品类真实商品数据。
 * NULL 字段统一返回 null，前端做空值兜底。
 */
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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

function sanitize(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) out[key] = value ?? null;
  return out;
}

const FIELD_LABEL_MAP: Record<string, string> = {
  play_style: '打法定位',
  flex: '中杆硬度',
  weight_class: '重量规格',
  tension_high: '最高建议磅数',
  feature: '线材特性',
  gauge: '线径',
  tension_max: '最高建议磅数',
  court_type: '适用场地',
  midsole: '中底材料',
  outsole: '外底结构',
  weight_g: '单鞋重量',
  wide: '楦型',
  fabric: '面料',
  sizes: '尺码范围',
  feather: '羽毛材料',
  speed: '速度规格',
  grade: '等级',
  capacity: '容量',
  bag_type: '包型',
  dimensions: '尺寸',
  acc_type: '配件类型',
  equip_type: '器材类型',
  material: '材料',
};

export interface EquipmentDimension {
  key: string;
  label: string;
  score: number | null;
  evidence: string;
}

const roundScore = (value: number) => Math.round(Math.max(1, Math.min(10, value)) * 10) / 10;
const textValue = (item: Record<string, unknown>, key: string) => {
  const value = item[key];
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
};
const numberValue = (item: Record<string, unknown>, key: string) => {
  const value = Number(item[key]);
  return Number.isFinite(value) && value > 0 ? value : null;
};
const evidenceLabel = (field: string) => FIELD_LABEL_MAP[field] ?? field;
const scored = (label: string, score: number, evidence: string): EquipmentDimension => ({
  key: label,
  label,
  score: roundScore(score),
  evidence,
});
const unsupported = (label: string, evidence: string): EquipmentDimension => ({
  key: label,
  label,
  score: null,
  evidence,
});
const keywordScore = (value: string, rules: Array<[string, number]>, fallback = 7.5) => (
  rules.find(([keyword]) => value.includes(keyword))?.[1] ?? fallback
);
const scaleScore = (value: number, low: number, high: number, inverse = false) => {
  const ratio = Math.max(0, Math.min(1, (value - low) / Math.max(1, high - low)));
  return 6 + (inverse ? 1 - ratio : ratio) * 3.5;
};

export const buildEquipmentDimensions = (
  category: string,
  item: Record<string, unknown>,
): EquipmentDimension[] => {
  const fromText = (
    label: string,
    field: string,
    rules: Array<[string, number]>,
    missing: string,
  ) => {
    const value = textValue(item, field);
    return value
      ? scored(label, keywordScore(value, rules), `${evidenceLabel(field)}：${value}`)
      : unsupported(label, missing);
  };
  const fromNumber = (
    label: string,
    field: string,
    low: number,
    high: number,
    unit: string,
    missing: string,
    inverse = false,
  ) => {
    const value = numberValue(item, field);
    return value == null
      ? unsupported(label, missing)
      : scored(label, scaleScore(value, low, high, inverse), `${evidenceLabel(field)}：${value}${unit}`);
  };

  if (category === 'racket') {
    return [
      fromText('力量传递', 'play_style', [['进攻', 9], ['全能', 8], ['防守', 7.2]], '缺少打法定位'),
      fromText('操控精准', 'flex', [['硬', 8.8], ['中', 8], ['软', 7.2]], '缺少中杆硬度'),
      fromText('挥速响应', 'weight_class', [['5U', 9.3], ['4U', 8.5], ['3U', 7.4], ['2U', 6.5]], '缺少重量规格'),
      fromText('击球舒适', 'flex', [['软', 9], ['中', 8.2], ['硬', 6.8]], '缺少中杆硬度'),
      fromNumber('框体稳定', 'tension_high', 20, 32, '磅', '缺少最高建议磅数'),
      unsupported('综合性价比', '缺少统一实测基准，价格不代替性能'),
    ];
  }
  if (category === 'string') {
    return [
      fromText('弹性反馈', 'feature', [['高弹', 9], ['弹', 8.3], ['耐久', 7]], '缺少线材特性'),
      fromNumber('落点控制', 'gauge', 0.61, 0.72, 'mm', '缺少线径', true),
      fromText('击球手感', 'feature', [['手感', 8.8], ['高弹', 8.4], ['耐久', 7]], '缺少手感描述'),
      fromNumber('保磅能力', 'tension_max', 24, 35, '磅', '缺少最高建议磅数'),
      fromNumber('耐打程度', 'gauge', 0.61, 0.72, 'mm', '缺少线径'),
      unsupported('综合性价比', '缺少统一耐久实测，价格不代替性能'),
    ];
  }
  if (category === 'shoe') {
    return [
      fromText('抓地适配', 'court_type', [['胶地', 8.8], ['木地板', 8.5], ['室内', 8.2]], '缺少适用场地'),
      fromText('缓震结构', 'midsole', [['缓震', 8.6], ['动力垫', 8.8], ['EVA', 7.8]], '缺少中底材料'),
      fromText('侧向稳定', 'outsole', [['橡胶', 8.2], ['碳板', 9], ['稳定', 8.6]], '缺少外底或稳定结构'),
      fromNumber('轻量程度', 'weight_g', 240, 420, 'g', '缺少单鞋重量', true),
      fromText('楦型适配', 'wide', [['宽', 8.8], ['标准', 7.8], ['窄', 6.8]], '缺少楦型信息'),
      unsupported('实际耐用程度', '缺少统一场地与时长下的磨损实测'),
    ];
  }
  if (category === 'apparel') {
    return [
      fromText('透气线索', 'fabric', [['网眼', 8.8], ['聚酯', 8], ['棉', 6.8]], '缺少面料信息'),
      fromText('伸展线索', 'fabric', [['弹力', 8.8], ['氨纶', 8.7], ['针织', 7.6]], '缺少弹性材料信息'),
      fromText('尺码覆盖', 'sizes', [['XS', 8.8], ['S', 8.2], ['M', 7.8]], '缺少尺码范围'),
      fromText('吸湿速干线索', 'fabric', [['速干', 9], ['聚酯', 8.2], ['棉', 6.5]], '缺少吸湿速干资料'),
      unsupported('实际耐用程度', '缺少洗涤与摩擦实测'),
      unsupported('综合性价比', '缺少统一穿着实测，价格不代替性能'),
    ];
  }
  if (category === 'shuttle') {
    return [
      fromText('羽毛材料', 'feather', [['天然', 8.8], ['鹅毛', 9.2], ['鸭毛', 7.8], ['尼龙', 7]], '缺少羽毛材料'),
      fromText('速度规格', 'speed', [['1', 7.5], ['2', 8], ['3', 8.5], ['77', 8]], '缺少球速规格'),
      fromText('等级标识', 'grade', [['比赛', 9], ['训练', 7.5], ['娱乐', 6.5]], '缺少等级信息'),
      unsupported('落点一致性', '缺少同批次飞行实测'),
      unsupported('实际耐打程度', '缺少统一击打次数实测'),
      unsupported('综合性价比', '缺少飞行与耐久实测，价格不代替性能'),
    ];
  }
  if (category === 'bag') {
    return [
      fromText('收纳容量', 'capacity', [['12', 9], ['9', 8.5], ['6', 8], ['3', 7]], '缺少容量信息'),
      fromText('携带方式', 'bag_type', [['背包', 8.5], ['双肩', 8.7], ['手提', 7.2]], '缺少包型信息'),
      fromText('体积信息', 'dimensions', [['mm', 8], ['cm', 8]], '缺少外部尺寸'),
      unsupported('分区设计', '缺少内部隔层资料'),
      unsupported('器材保护', '缺少缓冲与防水资料'),
      unsupported('实际耐用程度', '缺少负载与磨损实测'),
    ];
  }
  const descriptor = category === 'accessory' ? 'acc_type' : 'equip_type';
  return [
    fromText('用途明确度', descriptor, [['手胶', 8.5], ['穿线', 8.5]], '缺少用途类型'),
    fromText('材料信息', 'material', [['碳', 8.5], ['橡胶', 8], ['金属', 8]], '缺少材料信息'),
    fromText('尺寸信息', 'dimensions', [['mm', 8], ['cm', 8]], '缺少尺寸信息'),
    unsupported('使用便利', '缺少统一使用流程实测'),
    unsupported('结构稳定', '缺少负载或稳定性实测'),
    unsupported('实际耐用程度', '缺少寿命实测'),
  ];
};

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
    return this.db.get('feed', `SELECT * FROM ${table} WHERE id = ?`, [id]);
  }

  recommend(playStyle?: string, budget?: number) {
    let sql = 'SELECT * FROM shop_racket WHERE in_stock = 1 AND price > 0';
    const params: unknown[] = [];
    if (playStyle) { sql += ' AND play_style = ?'; params.push(playStyle); }
    if (budget && budget > 0) { sql += ' AND price <= ?'; params.push(budget); }
    sql += ' ORDER BY COALESCE(rating, 0) DESC, COALESCE(sales, 0) DESC, price ASC LIMIT 12';
    return this.db.all('feed', sql, params);
  }

  configuration(level = '新手') {
    const normalized = ['新手', '进阶', '高手'].includes(level) ? level : '新手';
    const ranges: Record<string, { racketMin: number; racketMax: number; tension: string; reason: string }> = {
      新手: { racketMin: 0, racketMax: 500, tension: '22–24 磅', reason: '优先容错、轻量和舒适，先建立稳定击球。' },
      进阶: { racketMin: 400, racketMax: 1200, tension: '24–27 磅', reason: '在稳定基础上平衡速度、控制与进攻。' },
      高手: { racketMin: 900, racketMax: 5000, tension: '27–30 磅', reason: '按打法选择硬度与平衡点，避免只看价格。' },
    };
    const range = ranges[normalized];
    const racket = this.db.get(
      'feed',
      `SELECT id, name, brand, price, play_style FROM shop_racket
       WHERE in_stock = 1 AND price BETWEEN ? AND ?
       ORDER BY COALESCE(rating, 0) DESC, COALESCE(sales, 0) DESC, price ASC LIMIT 1`,
      [range.racketMin, range.racketMax],
    );
    const string = this.db.get(
      'feed',
      `SELECT id, name, brand, price, feature FROM shop_string
       WHERE in_stock = 1 ORDER BY COALESCE(rating, 0) DESC, price ASC LIMIT 1`,
    );
    const shoe = this.db.get(
      'feed',
      `SELECT id, name, brand, price FROM shop_shoe
       WHERE in_stock = 1 ORDER BY COALESCE(rating, 0) DESC, price ASC LIMIT 1`,
    );
    return { level: normalized, ...range, racket, string, shoe };
  }

  scoreCard(category: string, id: number) {
    const item = this.getItem(category, id) as Record<string, unknown> | null;
    if (!item) throw new NotFoundException('装备不存在');
    const dimensions = buildEquipmentDimensions(category, item);
    const supportedScores = dimensions.flatMap((dimension) => dimension.score == null ? [] : [dimension.score]);
    const reviews = this.db.get<{ count: number; average: number }>(
      'feed',
      `SELECT COUNT(*) AS count, COALESCE(AVG(score), 0) AS average
       FROM equipment_review WHERE category = ? AND product_id = ?`,
      [category, id],
    ) ?? { count: 0, average: 0 };
    return {
      dimensions,
      overall: supportedScores.length
        ? Math.round(supportedScores.reduce((sum, score) => sum + score, 0) / supportedScores.length * 10) / 10
        : null,
      evidenceCoverage: supportedScores.length,
      reviewCount: reviews.count,
      userAverage: Math.round(reviews.average * 10) / 10,
      method: '仅依据可核验的公开参数做区间映射；缺失维度明确标为待补。价格、销量、品牌与站内评价不参与参数分，站内体验单独展示。',
      sponsoredWeight: 0,
    };
  }

  reviews(category: string, id: number) {
    if (!this.getItem(category, id)) throw new NotFoundException('装备不存在');
    return this.db.all(
      'feed',
      `SELECT * FROM equipment_review WHERE category = ? AND product_id = ?
       ORDER BY created_ts DESC LIMIT 50`,
      [category, id],
    );
  }

  addReview(category: string, id: number, userId: string, input: { author_name?: string; score?: number; body?: string }) {
    if (!this.getItem(category, id)) throw new NotFoundException('装备不存在');
    const score = Number(input.score);
    const body = input.body?.trim();
    if (!Number.isFinite(score) || score < 1 || score > 10) throw new BadRequestException('评分需要在 1 到 10 分之间');
    if (!body) throw new BadRequestException('评价内容不能为空');
    const result = this.db.run(
      'feed',
      `INSERT INTO equipment_review(category, product_id, user_id, author_name, score, body, created_ts)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category, id, userId, input.author_name?.trim() || '羽球用户', score, body, Date.now() / 1000],
    );
    return this.db.get('feed', 'SELECT * FROM equipment_review WHERE id = ?', [Number(result.lastInsertRowid)]);
  }
}
