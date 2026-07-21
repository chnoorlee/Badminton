import Link from "next/link";

/** 场馆端(B 端)布局:深色管理台 + 顶部导航。 */
export default function VenueLayout({ children }: { children: React.ReactNode }) {
  const nav = [
    { href: "/venue/courts", label: "场地" },
    { href: "/venue/coaches", label: "教练" },
    { href: "/venue/competitions", label: "竞赛" },
    { href: "/venue/referee", label: "裁判计分" },
  ];
  return (
    <div className="min-h-screen bg-[#0f0f12] text-white">
      <nav className="flex items-center gap-5 border-b border-white/10 px-6 py-3 text-sm">
        <Link href="/" className="text-white/50 hover:text-white">← 门户</Link>
        <Link href="/venue" className="font-extrabold italic text-[#FF2D2D]">🏸 场馆端</Link>
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="text-white/70 hover:text-white">
            {n.label}
          </Link>
        ))}
      </nav>
      <main>{children}</main>
    </div>
  );
}
