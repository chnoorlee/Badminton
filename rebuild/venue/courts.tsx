"use client";

/** 场地管理:列表 + 新建，点状态徽章切换 空闲/使用中/维护。 */
import { useEffect, useState } from "react";
import { venueApi, type Court } from "./api";

const NEXT: Record<string, string> = { 空闲: "使用中", 使用中: "维护", 维护: "空闲" };
const COLOR: Record<string, string> = { 空闲: "#22c55e", 使用中: "#FF2D2D", 维护: "#eab308" };

export default function CourtsPage() {
  const [list, setList] = useState<Court[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState(30);
  const [tags, setTags] = useState("");
  const load = () => venueApi.courts().then(setList);
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!name.trim()) return;
    await venueApi.addCourt({ name, price_per_hour: price, tags, status: "空闲" });
    setName(""); setTags(""); load();
  };
  const cycle = async (c: Court) => {
    await venueApi.updateCourt(c.id, { status: NEXT[c.status] ?? "空闲" });
    load();
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-xl font-extrabold italic">场地管理</h1>
      <div className="mb-5 flex flex-wrap gap-2 rounded-xl bg-white/5 p-3 text-sm">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="场地名 如 1号场"
          className="flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <input type="number" value={price} onChange={(e) => setNumber(setPrice, e.target.value)} placeholder="元/时"
          className="w-24 rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="标签 室内,木地板"
          className="flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2" />
        <button onClick={add} className="rounded-lg bg-[#FF2D2D] px-4 font-bold">添加</button>
      </div>
      <div className="space-y-2">
        {list.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm">
            <div>
              <span className="font-bold">{c.name}</span>
              <span className="ml-3 text-white/50">¥{c.price_per_hour}/时{c.tags ? ` · ${c.tags}` : ""}</span>
            </div>
            <button onClick={() => cycle(c)} className="rounded-full px-3 py-1 text-xs font-bold"
              style={{ background: `${COLOR[c.status] ?? "#888"}22`, color: COLOR[c.status] ?? "#aaa" }}>
              {c.status}
            </button>
          </div>
        ))}
        {list.length === 0 && <div className="py-8 text-center text-sm text-white/40">还没有场地,上面添加一个</div>}
      </div>
    </div>
  );
}

function setNumber(setter: (n: number) => void, v: string) {
  const n = parseInt(v, 10);
  setter(Number.isNaN(n) ? 0 : n);
}
