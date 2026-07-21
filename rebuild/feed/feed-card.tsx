"use client";

/**
 * 单张 feed 卡渲染(钩子入口形态)。体育风黑白红。
 * 颜色用 CSS 变量 + fallback:card-tuner 导出 tokens 后自动套用当前配色。
 * 纯展示 + onOpen 回调;卡间跳转由上层 CardShell 的"相关"条负责。
 */
import type { CardEntry } from "./types";

const TAG: Record<string, string> = {
  shopping: "选购",
  tournament: "赛事",
  venue: "约球",
  coaching: "教学",
};

export function FeedCard({
  card,
  onOpen,
}: {
  card: CardEntry;
  onOpen: () => void;
}) {
  const chips = (card.preview?.chips as string[] | undefined) ?? [];
  return (
    <article
      className="relative flex flex-col gap-3 overflow-hidden rounded-2xl p-4 shadow-xl"
      style={{ background: "var(--c-major,#0E0E10)", color: "var(--c-minor,#fff)" }}
    >
      {/* 左侧红色能量条 */}
      <span
        className="absolute inset-y-0 left-0 w-[5px]"
        style={{ background: "var(--c-accent,#FF2D2D)" }}
      />
      <div className="flex flex-col gap-1.5">
        <span
          className="-skew-x-6 self-start rounded px-2 py-0.5 text-[11px] font-extrabold uppercase italic text-white"
          style={{ background: "var(--c-accent,#FF2D2D)" }}
        >
          {TAG[card.type] ?? card.type} · {card.intentTag === "direct" ? "为你直达" : "推荐"}
        </span>
        <h3 className="text-2xl font-extrabold italic leading-tight">
          {card.hook.title}
        </h3>
        {card.hook.metric && (
          <div
            className="text-4xl font-black italic leading-none"
            style={{ color: "var(--c-accent,#FF2D2D)" }}
          >
            {card.hook.metric}
          </div>
        )}
      </div>

      {chips.length > 0 && (
        <div
          className="flex flex-wrap gap-1.5 border-t pt-3"
          style={{ borderColor: "color-mix(in srgb, var(--c-minor,#fff) 14%, transparent)" }}
        >
          {chips.map((c) => (
            <span
              key={c}
              className="rounded-full border px-2 py-0.5 text-[11px] font-bold"
              style={{ borderColor: "color-mix(in srgb, var(--c-minor,#fff) 24%, transparent)" }}
            >
              {c}
            </span>
          ))}
        </div>
      )}

      <button
        onClick={onOpen}
        className="mt-1 h-11 rounded-xl text-sm font-extrabold uppercase italic text-white"
        style={{ background: "var(--c-accent,#FF2D2D)" }}
      >
        进小程序看详情 ↗
      </button>
    </article>
  );
}
