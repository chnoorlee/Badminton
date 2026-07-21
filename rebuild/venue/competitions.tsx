"use client";

/** 竞赛管理:列表 + 开设(分制 + 局数 bo1/3/5/7 独立可调)。 */
import { useEffect, useState } from "react";
import { venueApi, type BestOfOption, type Competition, type FormatPreset } from "./api";

export default function CompetitionsPage() {
  const [list, setList] = useState<Competition[]>([]);
  const [formats, setFormats] = useState<FormatPreset[]>([]);
  const [bestOfs, setBestOfs] = useState<BestOfOption[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("单打");
  const [fmtKey, setFmtKey] = useState("21");
  const [bestOf, setBestOf] = useState(3);

  const load = () => venueApi.competitions().then(setList);
  useEffect(() => {
    load();
    venueApi.meta().then((m) => {
      setFormats(m.format_presets);
      setBestOfs(m.best_of_options);
    });
  }, []);

  const add = async () => {
    if (!name.trim()) return;
    const f = formats.find((x) => x.key === fmtKey);
    await venueApi.addCompetition({
      name, category,
      target_points: f?.target_points, win_by: f?.win_by,
      cap_points: f?.cap_points, best_of: bestOf, status: "报名中",
    });
    setName(""); load();
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-xl font-extrabold italic">竞赛管理</h1>
      <div className="mb-5 flex flex-wrap gap-2 rounded-xl bg-white/5 p-3 text-sm">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="赛事名 如 周末积分赛"
          className="min-w-40 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2">
          <option>单打</option><option>双打</option><option>混双</option>
        </select>
        <select value={fmtKey} onChange={(e) => setFmtKey(e.target.value)}
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2">
          {formats.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
        </select>
        <select value={bestOf} onChange={(e) => setBestOf(parseInt(e.target.value, 10))}
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2">
          {bestOfs.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
        </select>
        <button onClick={add} className="rounded-lg bg-[#FF2D2D] px-4 font-bold">开设</button>
      </div>
      <div className="space-y-2">
        {list.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm">
            <div>
              <span className="font-bold">{c.name}</span>
              <span className="ml-3 text-white/50">
                {c.category} · {c.target_points}/{c.win_by}{c.cap_points ? `/cap${c.cap_points}` : ""} · bo{c.best_of}
              </span>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">{c.status}</span>
          </div>
        ))}
        {list.length === 0 && <div className="py-8 text-center text-sm text-white/40">还没有竞赛,上面开设一个</div>}
      </div>
    </div>
  );
}
