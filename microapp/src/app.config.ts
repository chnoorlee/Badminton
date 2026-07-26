
export default defineAppConfig({
  pages: [
    // ── 用户端（C 端）──
    'pages/index/index',          // 首页门户
    'pages/search/index',         // 全局搜索
    'pages/profile/index',        // 个人中心 / 抖音登录
    'pages/feed/index',           // 羽球新闻
    'pages/venue/index',          // 场馆约球
    'pages/matchmaking/index',    // 附近球友 / 球龄匹配
    'pages/community/index',      // 论坛 / 社区互通
    'pages/chat/index',           // 球友私聊
    'pages/shop/index',           // 装备选购
    'pages/tournament/index',     // 羽坛赛事
    'pages/coaching/index',       // 技术教学
    'pages/rank/index',           // 天梯榜
    // ── 场馆端（B 端）──
    'pages/venue-admin/index',    // 场馆管理台
    'pages/venue-admin/referee',  // 裁判计分台
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#0f0f12',
    navigationBarTitleText: '羽球',
    navigationBarTextStyle: 'white',
  },
});
