export type SceneId =
  | "after-work"
  | "post-game"
  | "rainy"
  | "tournament"
  | "equipment";

export interface FeedVideo {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  username: string;
  likes: string;
  comments: string;
  palette: [string, string, string];
}

export interface PlayerMatch {
  initials: string;
  name: string;
  description: string;
  gradient: string;
}

export interface SceneCardData {
  id: SceneId;
  chip: string;
  simulatedTime: string;
  title: string;
  hook: string;
  metric: string;
  metricLabel: string;
  primaryLabel: string;
  reason: string;
  evidence: string;
  memory: string;
  update: string;
  social: string;
  chatHint: string;
  chatPlaceholder: string;
  analysis: string[];
  expandedIndex: number;
  player: PlayerMatch;
}

export const FEED_VIDEOS: FeedVideo[] = [
  {
    id: "music",
    emoji: "🎵",
    title: "热门音乐",
    subtitle: "戴上耳机，这段副歌刚好踩中今天的心情",
    username: "声音收藏夹",
    likes: "8.2万",
    comments: "2314",
    palette: ["#27144c", "#0e1028", "#05060c"],
  },
  {
    id: "basketball",
    emoji: "🏀",
    title: "街头篮球",
    subtitle: "下班后的球场，永远有人等下一局",
    username: "城市球场日记",
    likes: "3.6万",
    comments: "892",
    palette: ["#5a2414", "#1f1714", "#070707"],
  },
];

export const SCENE_ORDER: SceneId[] = [
  "after-work",
  "post-game",
  "rainy",
  "tournament",
  "equipment",
];

export const SCENE_CARDS: Record<SceneId, SceneCardData> = {
  "after-work": {
    id: "after-work",
    chip: "🕐 下班约球",
    simulatedTime: "18:30",
    title: "今晚能打",
    hook: "19:00，羽顺正缺一个你",
    metric: "92%",
    metricLabel: "水平匹配 · 3 人在约",
    primaryLabel: "加入这个球局",
    reason: "AI 推荐 · 和你水平匹配",
    evidence: "你的 Rank 1280，球局均值 1350，差距正好打得有来有回。",
    memory: "你习惯打后场，这局刚好缺个网前手",
    update: "3 小时内新开了 2 个球局",
    social: "本周 12 人来过 · 你的 3 个好友打过",
    chatHint: "这个点去羽顺不堵，8 分钟就到",
    chatPlaceholder: "问我球局、场馆或搭子…",
    analysis: ["正在匹配你的水平…", "正在检查场馆空场…", "找到 3 个合适球局"],
    expandedIndex: 2,
    player: {
      initials: "林",
      name: "林浩",
      description: "网前型 · Rank 1350 · 打过 3 次",
      gradient: "linear-gradient(135deg, #22e0a1, #176b4a)",
    },
  },
  "post-game": {
    id: "post-game",
    chip: "🏸 刚打完球",
    simulatedTime: "21:40",
    title: "今天这球",
    hook: "你的网前，真的变快了",
    metric: "+18%",
    metricLabel: "网前成功率 · 对比上周",
    primaryLabel: "看 30 秒复盘",
    reason: "AI 复盘 · 识别到 12 次主动抢网",
    evidence: "第 2 局 8:6 后，你连续 4 分都来自提前半步的封网。",
    memory: "和上周相比，你的网前成功率 +18%",
    update: "刚刚生成本场 3 个高光回合",
    social: "搭子阿凯给你的第 2 局点了个赞",
    chatHint: "你上周的反手进步了，今天适合练网前",
    chatPlaceholder: "问我刚才哪一拍最可惜…",
    analysis: ["正在回看本场回合…", "正在对比上周数据…", "发现 1 个明显进步"],
    expandedIndex: 3,
    player: {
      initials: "凯",
      name: "阿凯",
      description: "进攻型 · Rank 1318 · 常约搭子",
      gradient: "linear-gradient(135deg, #ffcf4a, #b76c21)",
    },
  },
  rainy: {
    id: "rainy",
    chip: "🌧️ 下雨天",
    simulatedTime: "18:10",
    title: "雨天也能打",
    hook: "离你最近的室内场刚放位",
    metric: "2 个",
    metricLabel: "19:00 前可订室内场",
    primaryLabel: "锁定室内场",
    reason: "AI 推荐 · 步行 6 分钟不淋雨",
    evidence: "结合实时降雨和你的通勤路线，B 口到场馆全程有连廊。",
    memory: "这是你第 3 次来全民健身中心",
    update: "11 分钟前刚释放明晚的 4 号场",
    social: "最活跃时段：周三晚 · 本周 18 人来过",
    chatHint: "雨会下到 20:10，走 B 口全程有顶棚",
    chatPlaceholder: "问我雨势、路线或空场…",
    analysis: ["正在看你附近的雨势…", "正在筛室内空场…", "找到 2 个不淋雨的选择"],
    expandedIndex: 2,
    player: {
      initials: "羽",
      name: "小羽",
      description: "防守型 · Rank 1260 · 同场 2 次",
      gradient: "linear-gradient(135deg, #60a5fa, #2457a7)",
    },
  },
  tournament: {
    id: "tournament",
    chip: "🏆 赛前一周",
    simulatedTime: "周六赛前",
    title: "会遇见的赛事",
    hook: "城市联赛，刚好适合现在的你",
    metric: "C 组",
    metricLabel: "AI 预估 · 晋级概率 68%",
    primaryLabel: "查看赛前方案",
    reason: "AI 预估 · 你在 C 组",
    evidence: "按近 6 场 Rank 波动和报名名单，你在 C 组中段，首轮对手偏拉吊。",
    memory: "你去年错过了报名，这次还剩 1 个名额",
    update: "3 小时前新增 2 位同水平选手",
    social: "你的搭子林浩也收藏了这场比赛",
    chatHint: "首轮对手偏拉吊，这周别再猛加杀球量",
    chatPlaceholder: "问我分组、对手或赛前训练…",
    analysis: ["正在分析近期 Rank…", "正在比对报名选手…", "已预估你的分组和对手"],
    expandedIndex: 1,
    player: {
      initials: "周",
      name: "周野",
      description: "拉吊型 · Rank 1336 · 可能同组",
      gradient: "linear-gradient(135deg, #c084fc, #6739a6)",
    },
  },
  equipment: {
    id: "equipment",
    chip: "🔧 该换装备",
    simulatedTime: "第 28 场",
    title: "装备·该换线",
    hook: "那声闷响，不是你的手感差",
    metric: "28 场",
    metricLabel: "本线累计使用 · 弹性下降 17%",
    primaryLabel: "看换线建议",
    reason: "AI 判断 · 击球声和出球速同时下降",
    evidence: "你最近 3 场后场球平均短了 42cm，28 磅已衰减到约 25.5 磅。",
    memory: "你偏进攻，上一条 BG-66UM 用得最顺手",
    update: "常去门店今天新增 2 个穿线空档",
    social: "同打法球友中，71% 选择高弹细线",
    chatHint: "不是你没发力，这条线大概掉了 2.5 磅",
    chatPlaceholder: "问我球拍、球线或磅数…",
    analysis: ["正在读取装备使用记录…", "正在对比近 3 场球速…", "找到手感变闷的原因"],
    expandedIndex: 0,
    player: {
      initials: "陈",
      name: "陈师傅",
      description: "穿线师 · 服务过你 2 次",
      gradient: "linear-gradient(135deg, #fb7185, #9d2e43)",
    },
  },
};

export function sceneForCurrentHour(hour: number): SceneId {
  if (hour >= 17 && hour < 20) return "after-work";
  if (hour >= 21 || hour < 1) return "post-game";
  return "tournament";
}

export const AI_PROFILE_QUESTIONS = [
  {
    id: "time",
    question: "你一般什么时候打球？",
    options: ["下班后", "周末白天", "时间随缘"],
  },
  {
    id: "style",
    question: "你更像哪种球友？",
    options: ["进攻压迫", "防守拉吊", "快乐双打"],
  },
] as const;

