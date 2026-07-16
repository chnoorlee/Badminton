import Link from "next/link";

/** C 端小程序首页(INDEX):聚合除场馆外的全部消费者入口。
 *  场馆端 / 运营后台是独立程序,不在此门户里。 */
export default function Portal() {
  const modules = [
    {
      href: "/user", emoji: "📱", title: "信息流 · 用户端",
      desc: "AI 信息流卡片 · 搜索决策(Ollama) · 全互通跳转 · 观看时长 feedback",
      tag: "pop-off · 抖音推流", color: "#22e0a1",
    },
    {
      href: "/booking", emoji: "📍", title: "定场",
      desc: "选球馆 · 挑日期时段 · 订场地 —— 直接预定空场,支持查看/取消我的预定",
      tag: "在线预定", color: "#38bdf8",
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
    { href: "/user", label: "信息流" },
    { href: "/booking", label: "定场" },
    { href: "/rank", label: "天梯榜" },
    { href: "/shop", label: "装备选购" },
    { href: "/tournament", label: "羽坛赛事" },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f12] text-white">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-black italic">🏸 羽球 · 小程序首页</h1>
        <p className="mt-1 text-sm text-white/50">C 端 INDEX · 信息流 / 定场 / 天梯 / 装备 / 赛事(场馆端为独立小程序)</p>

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
