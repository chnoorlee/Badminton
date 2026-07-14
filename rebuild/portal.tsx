import Link from "next/link";

/** 全景门户:一个入口看到三端 + 天梯,点进去看各自效果。 */
export default function Portal() {
  const modules = [
    {
      href: "/user", emoji: "📱", title: "用户端 · C 端",
      desc: "AI 信息流卡片 · 搜索决策(Ollama) · 全互通跳转 · 观看时长 feedback",
      tag: "抖音小程序入口", color: "#22e0a1",
    },
    {
      href: "/venue", emoji: "🏟️", title: "场馆端 · B 端",
      desc: "场地 · 教练 · 竞赛 · 裁判计分(可调赛制 + 得分原因按钮)",
      tag: "SQL Server", color: "#4DA3FF",
    },
    {
      href: "/ops", emoji: "🛰️", title: "服务端 · 运营总控",
      desc: "跨馆管理:各球馆的场地空闲/使用情况 + 教练情况一屏总览",
      tag: "多馆聚合", color: "#c07bff",
    },
    {
      href: "/rank", emoji: "🏆", title: "天梯榜",
      desc: "业余 Elo(对局真算/自动结算) · 职业 BWF(全 5 类真实爬取)",
      tag: "金边红底 · 双轨", color: "#FFD24A",
    },
    {
      href: "/shop", emoji: "🛒", title: "装备选购",
      desc: "YONEX/VICTOR/KUMPOO/李宁 官网爬取 · 8 细分品类 555 件 · 图片本地化",
      tag: "4 品牌 · 真实数据", color: "#ff8a3d",
    },
    {
      href: "/tournament", emoji: "📅", title: "羽坛赛事",
      desc: "中羽在线爬取(过 SHA256 PoW 盾) · 120 系列 459 场 · 深链完整签表对阵",
      tag: "过盾爬取", color: "#c07bff",
    },
  ];
  const quick = [
    { href: "/venue/referee", label: "裁判计分台" },
    { href: "/ops", label: "运营总控" },
    { href: "/shop", label: "装备选购" },
    { href: "/tournament", label: "羽坛赛事" },
    { href: "/rank", label: "天梯榜" },
    { href: "/user", label: "信息流" },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f12] text-white">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-black italic">🏸 羽球 App 全景</h1>
        <p className="mt-1 text-sm text-white/50">rebuild · 用户端 / 场馆端 / 服务端 + 天梯双轨</p>

        <div className="mt-8 space-y-4">
          {modules.map((m) => (
            <Link key={m.href} href={m.href}
              className="block rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-white/30"
              style={{ boxShadow: `inset 4px 0 0 ${m.color}` }}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{m.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold italic">{m.title}</span>
                    <span className="rounded px-2 py-0.5 text-[10px] font-bold"
                      style={{ background: `${m.color}22`, color: m.color }}>{m.tag}</span>
                  </div>
                  <div className="mt-1 text-sm text-white/55">{m.desc}</div>
                </div>
                <span className="text-white/30">→</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <div className="mb-2 text-xs uppercase tracking-wide text-white/40">快捷入口</div>
          <div className="flex flex-wrap gap-2">
            {quick.map((q) => (
              <Link key={q.href} href={q.href}
                className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-white/80 hover:border-[#FF2D2D] hover:text-white">
                {q.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 text-[11px] text-white/30">
          服务:前端 :3000 · FastAPI :8077 · Ollama :11434 · SQL Server badminton
        </div>
      </div>
    </div>
  );
}
