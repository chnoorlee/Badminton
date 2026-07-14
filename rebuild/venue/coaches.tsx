"use client";

/** 教练管理:列表 + 新建。 */
import { useEffect, useState } from "react";
import { venueApi, type Coach } from "./api";

export default function CoachesPage() {
  const [list, setList] = useState<Coach[]>([]);
  const [f, setF] = useState({ name: "", level: "", specialty: "", phone: "" });
  const load = () => venueApi.coaches().then(setList);
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!f.name.trim()) return;
    await venueApi.addCoach({ ...f, status: "在职" });
    setF({ name: "", level: "", specialty: "", phone: "" });
    load();
  };
  const upd = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-xl font-extrabold italic">教练管理</h1>
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl bg-white/5 p-3 text-sm md:grid-cols-4">
        <input value={f.name} onChange={(e) => upd("name", e.target.value)} placeholder="姓名"
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <input value={f.level} onChange={(e) => upd("level", e.target.value)} placeholder="级别 如 国家级"
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <input value={f.specialty} onChange={(e) => upd("specialty", e.target.value)} placeholder="专长 如 杀球/双打"
          className="rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <div className="flex gap-2">
          <input value={f.phone} onChange={(e) => upd("phone", e.target.value)} placeholder="电话"
            className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
          <button onClick={add} className="rounded-lg bg-[#FF2D2D] px-3 font-bold">加</button>
        </div>
      </div>
      <div className="space-y-2">
        {list.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm">
            <div>
              <span className="font-bold">{c.name}</span>
              <span className="ml-3 text-white/50">{[c.level, c.specialty, c.phone].filter(Boolean).join(" · ")}</span>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">{c.status}</span>
          </div>
        ))}
        {list.length === 0 && <div className="py-8 text-center text-sm text-white/40">还没有教练</div>}
      </div>
    </div>
  );
}
