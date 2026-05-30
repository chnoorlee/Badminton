"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CardHead } from "@/components/ui/glass-panel";
import { CoachingCard } from "./coaching-card";
import { CoachingAlter } from "./coaching-alter";

type View = "index" | "smash" | "clear";
type Item = { label: string; view?: View; lvl?: string };
type Cat = { id: string; name: string; desc: string; items: Item[] };

const CATS: Cat[] = [
  {
    id: "basic",
    name: "入门",
    desc: "打好地基的基础动作",
    items: [{ label: "高远球", view: "clear", lvl: "★★☆☆☆" }],
  },
  {
    id: "inter",
    name: "进阶",
    desc: "进攻连接与战术",
    items: [{ label: "杀球上网", view: "smash", lvl: "★★★☆☆" }],
  },
  {
    id: "adv",
    name: "提高",
    desc: "实战体系",
    items: [],
  },
];

export function CoachingIndex() {
  const [view, setView] = useState<View>("index");
  const [open, setOpen] = useState<Record<string, boolean>>({
    basic: true,
    inter: true,
  });

  /* 进入某技术 → 渲染对应技术卡(带返回);返回 → 回到一览 */
  if (view === "smash") return <CoachingCard onBack={() => setView("index")} />;
  if (view === "clear") return <CoachingAlter onBack={() => setView("index")} />;

  return (
    <section className="cindex flex h-full flex-col overflow-hidden">
      <style>{CSS_TEXT}</style>

      <CardHead title="羽毛球 · 教学一览" subtitle="按水平分级 · 点开选择技术" />

      <div className="catlist hide-scrollbar">
        {CATS.map((c) => {
          const isOpen = !!open[c.id];
          return (
            <div className="cat" key={c.id}>
              <button
                type="button"
                className={isOpen ? "cathead open" : "cathead"}
                aria-expanded={isOpen ? "true" : "false"}
                onClick={() => setOpen((o) => ({ ...o, [c.id]: !o[c.id] }))}
              >
                <span className="catname">{c.name}</span>
                <span className="catdesc">{c.desc}</span>
                <span className="cnt">
                  {c.items.length ? `${c.items.length} 个` : "敬请期待"}
                </span>
                <ChevronDown className="chev" size={16} />
              </button>

              {isOpen && (
                <div className="catbody">
                  {c.items.length === 0 ? (
                    <div className="tsoon">更多内容陆续上线…</div>
                  ) : (
                    c.items.map((it) => (
                      <button
                        key={it.label}
                        type="button"
                        className="tlink"
                        onClick={() => it.view && setView(it.view)}
                      >
                        <span className="tdot" />
                        <span className="tname">{it.label}</span>
                        {it.lvl && <span className="lvl">{it.lvl}</span>}
                        <ChevronRight className="tarrow" size={15} />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}

        <p className="cfoot">点技术名进入教学 · 卡内左上角可返回本页</p>
      </div>
    </section>
  );
}

/* ===== 作用域样式(.cindex,与教学卡同格式:大卡片) ===== */
const CSS_TEXT = `
.cindex{
  --move:#22e0a1;--gold:#ffcf4a;
  --ink:#f3f8f4;--dim:rgba(231,243,236,.66);--faint:rgba(231,243,236,.42);
  --line:rgba(255,255,255,.16);--card-2:rgba(16,52,38,.55);
  touch-action:pan-x pan-y;overscroll-behavior:contain;
  background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:14px;
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  box-shadow:0 10px 34px rgba(0,0,0,.34);
}
.cindex .catlist{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-top:2px;}
.cindex .cat{border:1px solid var(--line);border-radius:13px;background:var(--card-2);overflow:hidden;}
.cindex .cathead{width:100%;display:flex;align-items:center;gap:9px;padding:12px 13px;background:transparent;border:none;cursor:pointer;text-align:left;color:var(--ink);}
.cindex .cathead .catname{font-size:14px;font-weight:800;letter-spacing:.5px;flex:0 0 auto;}
.cindex .cathead .catdesc{font-size:10.5px;color:var(--faint);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cindex .cathead .cnt{margin-left:auto;font-size:10.5px;color:var(--faint);flex:0 0 auto;}
.cindex .cathead .chev{color:var(--dim);flex:0 0 auto;transition:transform .2s;}
.cindex .cathead.open .chev{transform:rotate(180deg);}
.cindex .catbody{display:flex;flex-direction:column;gap:5px;padding:0 8px 9px;}
.cindex .tlink{display:flex;align-items:center;gap:9px;width:100%;padding:10px 11px;border:1px solid transparent;border-radius:10px;background:rgba(255,255,255,.03);color:var(--move);font-size:13px;font-weight:700;cursor:pointer;text-align:left;transition:.15s;}
.cindex .tlink:hover{background:rgba(34,224,161,.1);border-color:rgba(34,224,161,.25);}
.cindex .tlink:active{transform:scale(.99);}
.cindex .tlink .tdot{width:6px;height:6px;border-radius:50%;background:var(--move);box-shadow:0 0 8px var(--move);flex:0 0 auto;}
.cindex .tlink .tname{flex:0 0 auto;}
.cindex .tlink .lvl{font-size:10px;font-weight:600;color:var(--gold);letter-spacing:1px;}
.cindex .tlink .tarrow{margin-left:auto;color:var(--move);opacity:.75;flex:0 0 auto;}
.cindex .tsoon{padding:8px 11px;font-size:11.5px;color:var(--faint);}
.cindex .cfoot{margin-top:4px;padding:2px;text-align:center;font-size:10px;color:var(--faint);}
`;
