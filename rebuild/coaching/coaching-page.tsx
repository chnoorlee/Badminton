"use client";

/**
 * 教学(coaching)—— 用户卡片之一。
 * 羽毛球教学视频:按技术分类 / 难度筛选,用「无头播放器」播放。
 * 数据经 /coaching/videos 拉取(分类器打标后灌入);当前含 sample,真实数据接入后自动替换。
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { coachingApi, type TeachingVideo, type Taxonomy } from "./api";
import { useHeadlessPlayer } from "./headless-player";

export default function CoachingPage() {
  const [tax, setTax] = useState<Taxonomy | null>(null);
  const [category, setCategory] = useState<string>("");
  const [level, setLevel] = useState<string>("");
  const [videos, setVideos] = useState<TeachingVideo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    coachingApi.taxonomy().then(setTax).catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    coachingApi
      .videos(category || undefined, level || undefined)
      .then(setVideos)
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, [category, level]);

  const player = useHeadlessPlayer(videos);
  const { current, playing, videoRef } = player;

  // 只显示有视频的分类 + "全部"
  const cats = useMemo(() => tax?.categories ?? [], [tax]);
  const counts = tax?.counts ?? {};

  return (
    <div className="min-h-screen bg-[#0f0f12] text-white">
      <div className="mx-auto max-w-2xl px-5 py-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-white/60 hover:text-white">← 返回门户</Link>
          <h1 className="text-2xl font-black italic">🎓 羽球教学</h1>
        </div>

        {/* 分类筛选 */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip active={category === ""} onClick={() => setCategory("")}>全部</Chip>
          {cats.map((c) => (
            <Chip key={c} active={c === category} onClick={() => setCategory(c)}>
              {c}
              {counts[c] ? <span className="ml-1 text-[10px] opacity-60">{counts[c]}</span> : null}
            </Chip>
          ))}
        </div>
        {/* 难度筛选 */}
        <div className="mt-2 flex flex-wrap gap-2">
          <Chip active={level === ""} onClick={() => setLevel("")} small>不限难度</Chip>
          {(tax?.levels ?? []).map((lv) => (
            <Chip key={lv} active={lv === level} onClick={() => setLevel(lv)} small>{lv}</Chip>
          ))}
        </div>

        {/* 无头播放器的"头":video 元素 + 控件由页面提供 */}
        <div className="mt-5">
          {loading ? (
            <div className="flex aspect-video items-center justify-center rounded-2xl bg-white/5 text-sm text-white/40">加载中…</div>
          ) : current ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
              <video
                ref={videoRef}
                src={current.video_url}
                poster={current.cover_url || undefined}
                controls
                playsInline
                className="aspect-video w-full bg-black"
              />
              <div className="flex flex-col gap-2 p-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#22e0a1]/15 px-2 py-0.5 text-[11px] font-bold text-[#22e0a1]">{current.category}</span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] text-white/70">{current.level}</span>
                  {current.coach && <span className="text-[11px] text-white/40">{current.coach}</span>}
                  {current.source === "sample" && <span className="ml-auto text-[10px] text-white/30">示例数据</span>}
                </div>
                <div className="text-sm font-bold">{current.title}</div>
                {/* 无头播放器动作:上一条 / 播放暂停 / 下一条 */}
                <div className="mt-1 flex items-center gap-2">
                  <button onClick={player.prev} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:border-white/40">◀◀ 上一条</button>
                  <button onClick={player.toggle} className="flex-1 rounded-lg bg-[#22e0a1] py-1.5 text-sm font-extrabold text-black hover:brightness-110">
                    {playing ? "⏸ 暂停" : "▶ 播放"}
                  </button>
                  <button onClick={player.next} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:border-white/40">下一条 ▶▶</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] text-center">
              <div className="text-sm text-white/50">该筛选下暂无教学视频</div>
              <div className="text-[11px] text-white/30">分类好的羽毛球教学视频接入后将在此播放</div>
            </div>
          )}
        </div>

        {/* 选集(播放列表) */}
        {videos.length > 1 && (
          <div className="mt-5">
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-white/40">选集 · {videos.length}</div>
            <div className="space-y-1.5">
              {videos.map((v, i) => (
                <button
                  key={v.id}
                  onClick={() => player.select(i)}
                  className={
                    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition " +
                    (i === player.index ? "bg-[#22e0a1]/15 text-white" : "bg-white/[0.03] text-white/70 hover:bg-white/10")
                  }
                >
                  <span className="text-white/40">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 truncate">{v.title}</span>
                  <span className="text-[10px] text-white/40">{v.category}·{v.level}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  small,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={
        (small ? "px-2.5 py-1 text-xs " : "px-3 py-1.5 text-sm ") +
        "rounded-full transition " +
        (active ? "bg-[#22e0a1] font-bold text-black" : "border border-white/15 text-white/80 hover:border-white/40")
      }
    >
      {children}
    </button>
  );
}
