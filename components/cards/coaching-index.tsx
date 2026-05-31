"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { CardHead } from "@/components/ui/glass-panel";
import { CoachingCard } from "./coaching-card";
import { CoachingAlter } from "./coaching-alter";

type View = "index" | "smash" | "clear";
type Item = { label: string; view?: View; lvl?: string };
type Cat = { id: string; name: string; desc: string; items: Item[]; preview?: number };

const CATS: Cat[] = [
  {
    id: "basic",
    name: "入门",
    desc: "打好地基的基础动作",
    preview: 4,
    items: [
      { label: "基础拍法：正手高远", view: "clear", lvl: "★★☆☆☆" },
      { label: "基础握拍：正手", lvl: "★☆☆☆☆" },
      { label: "基础握拍：反手", lvl: "★☆☆☆☆" },
      { label: "基础发球：正手发球", lvl: "★☆☆☆☆" },
      { label: "基础发球：反手发球", lvl: "★★☆☆☆" },
      { label: "基础拍法：正手挑球", lvl: "★★☆☆☆" },
    ],
  },
  {
    id: "inter",
    name: "进阶",
    desc: "进攻连接 · 单双打技战术",
    items: [
      { label: "基础步法：杀球上网", view: "smash", lvl: "★★★☆☆" },
      { label: "基础步法：左右截杀", lvl: "★★★☆☆" },
      { label: "基础步法：四方步法", lvl: "★★★☆☆" },
      { label: "单打技术：反手高远", lvl: "★★★☆☆" },
      { label: "打破僵局：多拍变线", lvl: "★★★★☆" },
      { label: "打破僵局：多拍变速", lvl: "★★★★☆" },
      { label: "单打技术：鱼跃救球", lvl: "★★★★☆" },
      { label: "单打技术：远端救球", lvl: "★★★★☆" },
      { label: "单打判断：出界、下网、感知", lvl: "★★★★☆" },
      { label: "双打技术：多次扑杀", lvl: "★★★★☆" },
      { label: "双打知识：追身、盲区、职责", lvl: "★★★★☆" },
      { label: "双打技术：离场救球", lvl: "★★★★★" },
    ],
  },
];

export function CoachingIndex() {
  // 默认先出现「杀球上网」技术卡;点卡内「索引」按钮才进入一览(与索引互换先后)
  const [view, setView] = useState<View>("smash");
  // 默认每类只露前两个(expanded=null);选一个则它展全、其余收起为标题
  const [expanded, setExpanded] = useState<string | null>(null);

  /* 进入某技术 → 渲染对应技术卡(带返回);返回 → 回到一览 */
  if (view === "smash") return <CoachingCard onBack={() => setView("index")} />;
  if (view === "clear") return <CoachingAlter onBack={() => setView("index")} />;

  return (
    <section className="cindex flex h-full flex-col overflow-hidden">
      <style>{CSS_TEXT}</style>

      <CardHead title="羽毛球 · 教学一览" subtitle="按水平分级 · 点开选择技术" />

      <div className="catlist hide-scrollbar">
        {CATS.map((c) => {
          const isExpanded = expanded === c.id;
          const previewMode = expanded === null;
          const visible = isExpanded
            ? c.items
            : previewMode
              ? c.items.slice(0, c.preview ?? 2)
              : [];
          return (
            <div className={isExpanded ? "cat expanded" : "cat"} key={c.id}>
              <button
                type="button"
                className={isExpanded ? "cathead open" : "cathead"}
                aria-expanded={isExpanded ? "true" : "false"}
                onClick={() => setExpanded(isExpanded ? null : c.id)}
              >
                <span className="catname">{c.name}</span>
                <span className="catdesc">{c.desc}</span>
                <span className="cnt">{c.items.length} 个</span>
                <span className="chevbox">
                  <ChevronDown size={15} />
                </span>
              </button>

              {visible.length > 0 && (
                <div className="catbody">
                  {visible.map((it) =>
                    it.view ? (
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
                    ) : (
                      <div key={it.label} className="tlink soon">
                        <span className="tdot" />
                        <span className="tname">{it.label}</span>
                        {it.lvl && <span className="lvl">{it.lvl}</span>}
                        <span className="soontag">待上线</span>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="cfoot">点开分类看全部 · 长列表可上下滑动</p>
    </section>
  );
}

/* ===== 作用域样式(.cindex,与教学卡同格式:大卡片) ===== */
const CSS_TEXT = `
.cindex{
  --move:#22e0a1;--gold:#ffcf4a;
  --ink:#f3f8f4;--dim:rgba(231,243,236,.66);--faint:rgba(231,243,236,.42);
  --line:rgba(255,255,255,.16);--card-2:rgba(255,255,255,0.06);
  touch-action:pan-x pan-y;overscroll-behavior:contain;
  background:var(--glass);border:1px solid var(--line);border-radius:16px;padding:14px;
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  box-shadow:inset 0 8px 30px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.06);
}
.cindex .catlist{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-top:2px;}
.cindex .cat{border:1px solid var(--line);border-radius:13px;background:var(--card-2);overflow:hidden;}
/* 展开的分类:撑满剩余高度,内部条目独立上下滑动(标题钉在顶部) */
.cindex .cat.expanded{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;}
.cindex .cat.expanded .cathead{flex:0 0 auto;}
.cindex .cat.expanded .catbody{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;}
.cindex .cat.expanded .catbody::-webkit-scrollbar{display:none;}
.cindex .cathead{width:100%;display:flex;align-items:center;gap:9px;padding:12px 13px;background:transparent;border:none;cursor:pointer;text-align:left;color:var(--ink);}
.cindex .cathead .catname{font-size:14px;font-weight:800;letter-spacing:.5px;flex:0 0 auto;}
.cindex .cathead .catdesc{font-size:10.5px;color:var(--faint);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cindex .cathead .cnt{margin-left:auto;font-size:10.5px;color:var(--faint);flex:0 0 auto;}
.cindex .cathead .chevbox{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:1px solid rgba(34,224,161,.4);border-radius:8px;background:rgba(34,224,161,.12);color:var(--move);transition:transform .2s,background .2s;}
.cindex .cathead.open .chevbox{transform:rotate(180deg);background:rgba(34,224,161,.22);}
.cindex .catbody{display:flex;flex-direction:column;gap:5px;padding:0 8px 9px;}
.cindex .tlink{display:flex;align-items:center;gap:9px;width:100%;padding:10px 11px;border:1px solid transparent;border-radius:10px;background:rgba(255,255,255,.03);color:var(--move);font-size:13px;font-weight:700;cursor:pointer;text-align:left;transition:.15s;}
.cindex .tlink:hover{background:rgba(34,224,161,.1);border-color:rgba(34,224,161,.25);}
.cindex .tlink:active{transform:scale(.99);}
.cindex .tlink .tdot{width:6px;height:6px;border-radius:50%;background:var(--move);box-shadow:0 0 8px var(--move);flex:0 0 auto;}
.cindex .tlink .tname{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cindex .tlink.soon{color:var(--faint);font-weight:600;cursor:default;background:transparent;border-color:transparent;}
.cindex .tlink.soon:hover{background:transparent;border-color:transparent;}
.cindex .tlink.soon .tdot{background:rgba(255,255,255,.22);box-shadow:none;}
.cindex .soontag{margin-left:auto;flex:0 0 auto;font-size:9.5px;font-weight:600;color:var(--faint);border:1px solid var(--line);border-radius:6px;padding:1px 6px;}
.cindex .tlink .lvl{font-size:10px;font-weight:600;color:var(--gold);letter-spacing:1px;}
.cindex .tlink .tarrow{margin-left:auto;color:var(--move);opacity:.75;flex:0 0 auto;}
.cindex .tsoon{padding:8px 11px;font-size:11.5px;color:var(--faint);}
.cindex .cfoot{flex:0 0 auto;margin-top:8px;padding:2px;text-align:center;font-size:10px;color:var(--faint);}
`;
