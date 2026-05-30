/**
 * 极简拼音输入引擎(纯函数,无 UI / 无副作用)。
 *
 * 不依赖任何外部词库 —— 内置一个面向「羽毛球场景 + 通用高频」的精简词表,
 * 体积小、可控,demo 里「输啥都能出词」。需要扩词时直接往 WORDS 里加 [拼音, 词] 即可。
 *
 *   getCandidates("yumaoqiu") -> ["羽毛球"]
 *   getCandidates("yu")       -> ["羽毛球","羽毛","预约","羽","雨","鱼",...]
 *   segment("yumaoqiu")       -> ["yu","mao","qiu"]
 */

/* ── 标准拼音音节表(用于贪心切分,长音节优先匹配) ─────────────── */
const SYLLABLE_LIST =
  "zhuang chuang shuang xiang jiang qiang niang liang guang kuang huang " +
  "zhang chang shang zhong chong sheng zheng cheng sheng bian pian mian " +
  "dian tian nian lian jian qian xian zhao chao shao biao piao miao diao " +
  "tiao niao liao jiao qiao xiao zhou chou shou zhuan chuan shuan zhuai " +
  "chuai zhui chui shui zhun chun shun zhuo chuo shuo bing ping ming ding " +
  "ting ning ling jing qing xing ying gong kong hong zong cong song rong " +
  "yong weng heng geng keng neng leng reng zeng ceng seng feng peng meng " +
  "deng teng beng dang tang nang lang gang kang hang zang cang sang fang " +
  "pang mang wang yang zhen chen shen zhei guai kuai huai zhua chua shua " +
  "zhan chan shan shei zhan chan shan ran gan kan han nan lan ban pan " +
  "man fan dan tan zan can san ang eng yin yun ying wai wei wan wen weng " +
  "yan yao you yang yong yuan yue yun bai pai mai dai tai nai lai gai kai " +
  "hai zai cai sai bao pao mao dao tao nao lao gao kao hao zao cao sao " +
  "ban pan man fan dan tan nan lan gan kan han zan can san ben pen men " +
  "fen den nen gen ken hen zen cen sen bei pei mei fei dei nei lei gei " +
  "hei zei zhi chi shi ban pin bin min nin lin jin qin xin yin gun kun " +
  "hun zun cun sun lun dun tun nun bie pie mie die tie nie lie jie qie " +
  "xie bin pin min nin lin jin qin xin gua kua hua zhua qua xua hua jua " +
  "lou kou hou zou cou sou dou tou nou gou rou mou fou pou ai ei ao ou " +
  "an en ang eng er yi wu yu ya ye yo wa wo a o e " +
  "ba pa ma fa da ta na la ga ka ha za ca sa zha cha sha re ze ce se " +
  "bo po mo fo lo wo " +
  "bi pi mi di ti ni li ji qi xi yi zi ci si zhi chi shi ri " +
  "bu pu mu fu du tu nu lu gu ku hu zu cu su zhu chu shu ru yu " +
  "ge ke he me ne le de te ze ce se re " +
  "gei hei mou la li lu";

const SYLLABLES = new Set(SYLLABLE_LIST.split(/\s+/).filter(Boolean));
// 贪心切分时按长度从长到短尝试
const MAX_SYL = 6;

/* ── 词表:[全拼(无分隔), 词]。同一拼音可有多条,顺序 = 候选优先级 ───── */
type Pair = readonly [string, string];

const WORDS: Pair[] = [
  // —— 羽毛球场景词 ——
  ["yumaoqiu", "羽毛球"],
  ["yumao", "羽毛"],
  ["qiupai", "球拍"],
  ["qiuguan", "球馆"],
  ["changguan", "场馆"],
  ["changdi", "场地"],
  ["yueqiu", "约球"],
  ["qiuyou", "球友"],
  ["jiaolian", "教练"],
  ["baoming", "报名"],
  ["zhuangbei", "装备"],
  ["huanxian", "换线"],
  ["shuangda", "双打"],
  ["danda", "单打"],
  ["faqiu", "发球"],
  ["shaqiu", "杀球"],
  ["wangqian", "网前"],
  ["houchang", "后场"],
  ["bufa", "步法"],
  ["xunlian", "训练"],
  ["bisai", "比赛"],
  ["saishi", "赛事"],
  ["liansai", "联赛"],
  ["guanjun", "冠军"],
  ["yuyue", "预约"],
  ["yuding", "预订"],
  ["fujin", "附近"],
  ["tuijian", "推荐"],
  ["sousuo", "搜索"],
  ["pingfen", "评分"],
  ["jiage", "价格"],
  ["shouhuo", "收获"],
  ["chengshi", "城市"],
  ["shijian", "时间"],
  ["didian", "地点"],
  ["shenyuqi", "石宇奇"],
  ["sudimanbei", "苏迪曼杯"],

  // —— 通用高频词 ——
  ["nihao", "你好"],
  ["women", "我们"],
  ["nimen", "你们"],
  ["xiexie", "谢谢"],
  ["shenme", "什么"],
  ["zenme", "怎么"],
  ["keyi", "可以"],
  ["meiyou", "没有"],
  ["zhege", "这个"],
  ["nage", "那个"],
  ["zhongguo", "中国"],
  ["zhoumo", "周末"],
  ["jintian", "今天"],
  ["mingtian", "明天"],
  ["xianzai", "现在"],
  ["zhidao", "知道"],
  ["xihuan", "喜欢"],
  ["kaishi", "开始"],

  // —— 常用单字(也用于逐字兜底) ——
  ["yu", "羽"], ["yu", "雨"], ["yu", "鱼"], ["yu", "与"], ["yu", "语"], ["yu", "玉"],
  ["mao", "毛"], ["mao", "猫"], ["mao", "帽"],
  ["qiu", "球"], ["qiu", "求"], ["qiu", "秋"],
  ["pai", "拍"], ["pai", "排"], ["pai", "牌"],
  ["da", "打"], ["da", "大"], ["da", "达"],
  ["yue", "约"], ["yue", "月"], ["yue", "越"],
  ["ni", "你"], ["ni", "尼"],
  ["hao", "好"], ["hao", "号"], ["hao", "豪"],
  ["wo", "我"], ["wo", "握"],
  ["men", "们"], ["men", "门"],
  ["shi", "是"], ["shi", "时"], ["shi", "事"], ["shi", "十"], ["shi", "市"], ["shi", "石"],
  ["de", "的"], ["de", "得"], ["de", "地"],
  ["bu", "不"], ["bu", "部"], ["bu", "步"],
  ["le", "了"], ["le", "乐"],
  ["zai", "在"], ["zai", "再"],
  ["you", "有"], ["you", "又"], ["you", "友"], ["you", "右"],
  ["he", "和"], ["he", "喝"], ["he", "河"],
  ["lai", "来"], ["lai", "赖"],
  ["qu", "去"], ["qu", "区"], ["qu", "取"],
  ["dian", "点"], ["dian", "电"], ["dian", "店"],
  ["chang", "场"], ["chang", "长"], ["chang", "常"],
  ["guan", "馆"], ["guan", "管"], ["guan", "关"],
  ["fen", "分"], ["fen", "份"],
  ["jian", "件"], ["jian", "见"], ["jian", "间"],
  ["tian", "天"], ["tian", "田"], ["tian", "甜"],
  ["hen", "很"], ["hen", "狠"],
  ["xian", "线"], ["xian", "先"], ["xian", "现"],
  ["bei", "杯"], ["bei", "背"], ["bei", "被"], ["bei", "北"],
  ["jin", "近"], ["jin", "进"], ["jin", "金"], ["jin", "今"],
];

/** 贪心切分:把连续拼音串切成音节序列(用于显示 yu'mao'qiu)。 */
export function segment(buffer: string): string[] {
  const s = buffer.toLowerCase();
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    let matched = "";
    for (let len = Math.min(MAX_SYL, s.length - i); len >= 1; len--) {
      const chunk = s.slice(i, i + len);
      if (SYLLABLES.has(chunk)) {
        matched = chunk;
        break;
      }
    }
    if (matched) {
      out.push(matched);
      i += matched.length;
    } else {
      // 无法识别的残片:单独成段,继续
      out.push(s[i]);
      i += 1;
    }
  }
  return out;
}

/** 由拼音串得到汉字候选(精确 → 前缀 → 首音节单字兜底)。 */
export function getCandidates(buffer: string, limit = 24): string[] {
  const b = buffer.toLowerCase().replace(/[^a-z]/g, "");
  if (!b) return [];

  const exact: string[] = [];
  const prefix: string[] = [];
  for (const [py, word] of WORDS) {
    if (py === b) exact.push(word);
    else if (py.startsWith(b)) prefix.push(word);
  }

  // 首音节单字兜底:输入跨多音节但无整词命中时,至少给出首字
  const fallback: string[] = [];
  if (exact.length === 0) {
    const syl = segment(b);
    if (syl.length > 0) {
      const first = syl[0];
      for (const [py, word] of WORDS) {
        if (py === first && word.length === 1) fallback.push(word);
      }
    }
  }

  const seen = new Set<string>();
  const result: string[] = [];
  for (const w of [...exact, ...prefix, ...fallback]) {
    if (!seen.has(w)) {
      seen.add(w);
      result.push(w);
      if (result.length >= limit) break;
    }
  }
  return result;
}

/** 候选词条上方展示用:把已输入拼音按音节用 ' 连接。 */
export function displayPinyin(buffer: string): string {
  return segment(buffer).join("'");
}
