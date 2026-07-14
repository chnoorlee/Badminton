"use client";

/** 场馆端概览:四大模块入口 + 数量统计。 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { venueApi } from "./api";

export default function VenueHome() {
  const [stat, setStat] = useState({ courts: 0, coaches: 0, comps: 0, matches: 0 });
  useEffect(() => {
    Promise.all([
      venueApi.courts(), venueApi.coaches(), venueApi.competitions(), venueApi.matches(),
    ]).then(([a, b, c, d]) =>
      setStat({ courts: a.length, coaches: b.length, comps: c.length, matches: d.length })
    ).catch(() => {});
  }, []);

  const cards = [
    { href: "/venue/courts", label: "场地管理", n: stat.courts, unit: "块场地" },
    { href: "/venue/coaches", label: "教练管理", n: stat.coaches, unit: "位教练" },
    { href: "/venue/competitions", label: "竞赛管理", n: stat.comps, unit: "场赛事" },
    { href: "/venue/referee", label: "裁判计分", n: stat.matches, unit: "场对局" },
  ];

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-1 text-2xl font-extrabold italic">场馆管理台</h1>
      <p className="mb-6 text-sm text-white/50">场地 · 教练 · 竞赛 · 裁判计分</p>
      <div className="grid grid-cols-2 gap-4">
        {cards.map((c) => (
          <Link key={c.href} href={c.href}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-[#FF2D2D]/50">
            <div className="text-sm text-white/60">{c.label}</div>
            <div className="mt-2">
              <span className="text-4xl font-black italic text-[#FF2D2D]">{c.n}</span>
              <span className="ml-2 text-sm text-white/50">{c.unit}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
