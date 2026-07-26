export type LuckyPoolEntry = { name: string; url: string };
export type HoroscopeLuckySnapshotJson = { lucky_items: LuckyPoolEntry[]; direction: LuckyPoolEntry; time: LuckyPoolEntry };
export type LuckySnapshotParsed = { lucky_items: LuckyPoolEntry[]; direction?: LuckyPoolEntry; time?: LuckyPoolEntry };

const B = 'https://lf3-static.bytednsdoc.com/obj/eden-cn/lm_wwhpupt_ylwvslclk/ljhwZthlaukjlkulzlp/lucky_0501/';
const e = (name: string, file: string): LuckyPoolEntry => ({ name, url: B + file });

/** 词表：直接修改此处维护 url */
export const HOROSCOPE_LUCKY_POOLS = {
  lucky_item: [
    e('珍珠', 'lucky_item_000_珍珠.png'),   e('水晶', 'lucky_item_001_水晶.png'),   e('绿植', 'lucky_item_002_绿植.png'),   e('金币', 'lucky_item_003_金币.png'),
    e('钥匙', 'lucky_item_004_钥匙.png'),   e('丝带', 'lucky_item_005_丝带.png'),   e('铃铛', 'lucky_item_006_铃铛.png'),   e('香包', 'lucky_item_007_香包.png'),
    e('书签', 'lucky_item_008_书签.png'),   e('钢笔', 'lucky_item_009_钢笔.png'),   e('咖啡', 'lucky_item_010_咖啡.png'),   e('鲜花', 'lucky_item_011_鲜花.png'),
    e('糖果', 'lucky_item_012_糖果.png'),   e('香水', 'lucky_item_013_香水.png'),   e('手链', 'lucky_item_014_手链.png'),   e('戒指', 'lucky_item_015_戒指.png'),
    e('耳钉', 'lucky_item_016_耳钉.png'),   e('胸针', 'lucky_item_017_胸针.png'),   e('发夹', 'lucky_item_018_发夹.png'),   e('丝巾', 'lucky_item_019_丝巾.png'),
    e('钱包', 'lucky_item_020_钱包.png'),   e('卡片', 'lucky_item_021_卡片.png'),   e('便签', 'lucky_item_022_便签.png'),   e('日历', 'lucky_item_023_日历.png'),
    e('闹钟', 'lucky_item_024_闹钟.png'),   e('茶杯', 'lucky_item_025_茶杯.png'),   e('白茶', 'lucky_item_026_白茶.png'),   e('柠檬', 'lucky_item_027_柠檬.png'),
    e('苹果', 'lucky_item_028_苹果.png'),   e('樱桃', 'lucky_item_029_樱桃.png'),   e('草莓', 'lucky_item_030_草莓.png'),   e('葡萄', 'lucky_item_031_葡萄.png'),
    e('橙子', 'lucky_item_032_橙子.png'),   e('蜜桃', 'lucky_item_033_蜜桃.png'),   e('贝壳', 'lucky_item_034_贝壳.png'),   e('海星', 'lucky_item_035_海星.png'),
    e('羽毛', 'lucky_item_036_羽毛.png'),   e('云朵', 'lucky_item_037_云朵.png'),   e('星星', 'lucky_item_038_星星.png'),   e('月亮', 'lucky_item_039_月亮.png'),
    e('太阳', 'lucky_item_040_太阳.png'),   e('彩虹', 'lucky_item_041_彩虹.png'),   e('雨伞', 'lucky_item_042_雨伞.png'),   e('风铃', 'lucky_item_043_风铃.png'),
    e('蜡烛', 'lucky_item_044_蜡烛.png'),   e('相框', 'lucky_item_045_相框.png'),   e('镜子', 'lucky_item_046_镜子.png'),   e('梳子', 'lucky_item_047_梳子.png'),
    e('口红', 'lucky_item_048_口红.png'),   e('粉饼', 'lucky_item_049_粉饼.png'),   e('水杯', 'lucky_item_050_水杯.png'),   e('抱枕', 'lucky_item_051_抱枕.png'),
    e('玩偶', 'lucky_item_052_玩偶.png'),   e('小熊', 'lucky_item_053_小熊.png'),   e('猫咪', 'lucky_item_054_猫咪.png'),   e('兔子', 'lucky_item_055_兔子.png'),
    e('鲸鱼', 'lucky_item_056_鲸鱼.png'),   e('蝴蝶', 'lucky_item_057_蝴蝶.png'),   e('瓢虫', 'lucky_item_058_瓢虫.png'),   e('海豚', 'lucky_item_059_海豚.png'),
    e('松果', 'lucky_item_060_松果.png'),   e('叶子', 'lucky_item_061_叶子.png'),   e('花瓶', 'lucky_item_062_花瓶.png'),   e('盆栽', 'lucky_item_063_盆栽.png'),
    e('多肉', 'lucky_item_064_多肉.png'),   e('玫瑰', 'lucky_item_065_玫瑰.png'),   e('百合', 'lucky_item_066_百合.png'),   e('雏菊', 'lucky_item_067_雏菊.png'),
    e('向日葵', 'lucky_item_068_向日葵.png'), e('薰衣草', 'lucky_item_069_薰衣草.png'), e('檀香', 'lucky_item_070_檀香.png'),  e('香薰', 'lucky_item_071_香薰.png'),
    e('毛毯', 'lucky_item_072_毛毯.png'),   e('围巾', 'lucky_item_073_围巾.png'),   e('手套', 'lucky_item_074_手套.png'),   e('帽子', 'lucky_item_075_帽子.png'),
    e('球鞋', 'lucky_item_076_球鞋.png'),   e('背包', 'lucky_item_077_背包.png'),   e('信封', 'lucky_item_078_信封.png'),   e('邮票', 'lucky_item_079_邮票.png'),
    e('票夹', 'lucky_item_080_票夹.png'),   e('相机', 'lucky_item_081_相机.png'),   e('耳机', 'lucky_item_082_耳机.png'),   e('唱片', 'lucky_item_083_唱片.png'),
    e('乐谱', 'lucky_item_084_乐谱.png'),   e('吉他', 'lucky_item_085_吉他.png'),   e('画笔', 'lucky_item_086_画笔.png'),   e('颜料', 'lucky_item_087_颜料.png'),
    e('积木', 'lucky_item_088_积木.png'),   e('骰子', 'lucky_item_089_骰子.png'),   e('拼图', 'lucky_item_090_拼图.png'),   e('宝石', 'lucky_item_091_宝石.png'),
    e('玛瑙', 'lucky_item_092_玛瑙.png'),   e('琥珀', 'lucky_item_093_琥珀.png'),   e('玉石', 'lucky_item_094_玉石.png'),   e('银饰', 'lucky_item_095_银饰.png'),
    e('铜铃', 'lucky_item_096_铜铃.png'),   e('锦囊', 'lucky_item_097_锦囊.png'),   e('护符', 'lucky_item_098_护符.png'),   e('罗盘', 'lucky_item_099_罗盘.png'),
  ],
  direction: [
    e('正东', 'direction_000_正东.png'), e('东南', 'direction_001_东南.png'), e('正南', 'direction_002_正南.png'), e('西南', 'direction_003_西南.png'),
    e('正西', 'direction_004_正西.png'), e('西北', 'direction_005_西北.png'), e('正北', 'direction_006_正北.png'), e('东北', 'direction_007_东北.png'),
  ],
  time: [
    e('23-1点', 'time_000_23-1点.png'), e('1-3点', 'time_001_1-3点.png'),   e('3-5点', 'time_002_3-5点.png'),   e('5-7点', 'time_003_5-7点.png'),
    e('7-9点', 'time_004_7-9点.png'),   e('9-11点', 'time_005_9-11点.png'), e('11-13点', 'time_006_11-13点.png'), e('13-15点', 'time_007_13-15点.png'),
    e('15-17点', 'time_008_15-17点.png'), e('17-19点', 'time_009_17-19点.png'), e('19-21点', 'time_010_19-21点.png'), e('21-23点', 'time_011_21-23点.png'),
  ],
};

/** Fisher–Yates：打乱副本，避免 prompt 里固定顺序导致模型总锚定列表前几项（如珍珠、水晶） */
function shuffleCopy<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

/** 供 LLM prompt：三类候选各自打乱后，再将三段说明整体打乱拼接，避免模型总先读「幸运物」段 */
export const formatLuckyPoolNamesForPrompt = () => {
  const items = shuffleCopy(HOROSCOPE_LUCKY_POOLS.lucky_item)
    .map((x) => x.name)
    .join('、');
  const times = shuffleCopy(HOROSCOPE_LUCKY_POOLS.time)
    .map((x) => x.name)
    .join('、');
  const dirs = shuffleCopy(HOROSCOPE_LUCKY_POOLS.direction)
    .map((x) => x.name)
    .join('、');
  const blocks = [
    `幸运物候选（顺序无优先级，请每次尽量选不同组合，勿总重复使用相同两项）：${items}。`,
    `吉时候选：${times}。`,
    `方位候选：${dirs}。`,
  ];
  return shuffleCopy(blocks).join('');
};

const toSafeName = (value: unknown): string => {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value).trim();
  }
  return '';
};

const rand = (pool: LuckyPoolEntry[]) => pool[Math.floor(Math.random() * pool.length)];
const lookup = (name: unknown, pool: LuckyPoolEntry[]) =>
  pool.find((x) => x.name === toSafeName(name)) ?? rand(pool);
const distinct = (a: LuckyPoolEntry, b: LuckyPoolEntry, pool: LuckyPoolEntry[]) =>
  a.name !== b.name ? b : rand(pool.filter((x) => x.name !== a.name)) ?? b;

/** LLM 结果 → 幸运快照；data 为 null 则全随机；两幸运物必不同 */
export function resolveLucky(data: Record<string, unknown> | null): HoroscopeLuckySnapshotJson {
  const L = HOROSCOPE_LUCKY_POOLS.lucky_item;
  const item1 = lookup(data?.lucky_item_1, L);
  return {
    lucky_items: [item1, distinct(item1, lookup(data?.lucky_item_2, L), L)],
    time: lookup(data?.lucky_time, HOROSCOPE_LUCKY_POOLS.time),
    direction: lookup(data?.lucky_direction, HOROSCOPE_LUCKY_POOLS.direction),
  };
}

const getName = (x: unknown) => {
  if (x && typeof x === 'object' && 'name' in x) {
    const record = x as Record<string, unknown>;
    return toSafeName(record.name);
  }
  return toSafeName(x);
};

/** 读库里的 lucky_things_json → 解析快照；认不出名字随机兜底 */
export function parseLuckySnapshot(value: unknown): LuckySnapshotParsed {
  let v = value;
  if (typeof v === 'string') { try { v = JSON.parse(v); } catch { return { lucky_items: [] }; } }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { lucky_items: [] };
  const o = v as Record<string, unknown>;
  const L = HOROSCOPE_LUCKY_POOLS.lucky_item;
  const items = (Array.isArray(o.lucky_items) ? o.lucky_items : []).map((x) => lookup(getName(x), L));
  if (items.length >= 2) items[1] = distinct(items[0], items[1], L);
  return {
    lucky_items: items,
    time: o.time != null ? lookup(getName(o.time), HOROSCOPE_LUCKY_POOLS.time) : undefined,
    direction: o.direction != null ? lookup(getName(o.direction), HOROSCOPE_LUCKY_POOLS.direction) : undefined,
  };
}
