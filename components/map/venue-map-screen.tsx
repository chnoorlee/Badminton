"use client";

import { useCallback, useMemo, useState } from "react";
import {
  SignalHigh,
  BatteryFull,
  Search,
  Navigation,
  Crosshair,
} from "lucide-react";
import {
  courts,
  rankedCourts,
  recommendedCourtId,
  bestValueCourtId,
  drivingMinutes,
} from "@/lib/courts";
import {
  InteractiveMap,
  type Transform,
  type Viewport,
} from "@/components/map/interactive-map";
import { MapOverview } from "@/components/map/map-overview";
import { VenueList } from "@/components/map/venue-list";

/**
 * 场馆全屏页:作为 HomeFlow 4 段流之一被嵌入,
 * 因此不在内部挂载 KeyboardProvider / BottomNav / ChatBox,
 * 这些由父级共享一份,以保证翻页时状态/上下文一致。
 */
export function VenueMapScreen() {
  const ranked = useMemo(() => rankedCourts(), []);
  const optimal = ranked[0];
  const secondary = ranked.slice(1, 3);
  const kingId = useMemo(() => bestValueCourtId(), []);

  const [selectedId, setSelectedId] = useState<string>(() =>
    recommendedCourtId()
  );
  const [mapT, setMapT] = useState<Transform | null>(null);
  const [mapVp, setMapVp] = useState<Viewport | null>(null);
  const [recenter, setRecenter] = useState(0);

  const onViewportChange = useCallback((t: Transform, vp: Viewport) => {
    setMapT(t);
    setMapVp(vp);
  }, []);

  const selected = courts.find((c) => c.id === selectedId) ?? optimal;

  return (
    <div className="relative flex h-full w-full flex-col bg-[#08110c]">
      {/* —— 顶部状态栏 + 关注/推荐 —— */}
      <header className="relative z-30 shrink-0">
        <div className="flex h-[50px] items-center justify-between px-[26px] pt-[14px] text-sm font-semibold text-[var(--txt)]">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <SignalHigh size={14} strokeWidth={2.2} />
            <BatteryFull size={18} strokeWidth={2} />
          </div>
        </div>
        <div className="relative flex items-center justify-center gap-5 pb-2">
          <span className="text-[15px] text-white/55">关注</span>
          <span className="text-[15px] text-white/25">|</span>
          <span className="relative text-[16px] font-bold text-white">
            推荐
            <span
              className="absolute -bottom-[6px] left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full"
              style={{
                background: "var(--accent)",
                boxShadow: "0 0 8px var(--accent-glow)",
              }}
            />
          </span>
          <span className="absolute right-[18px] flex h-8 w-8 items-center justify-center rounded-full bg-white/10 backdrop-blur-[8px]">
            <Search size={15} className="text-white/70" />
          </span>
        </div>
      </header>

      {/* —— 上半部分：地图 + 路径规划 —— */}
      <section className="relative min-h-0 flex-1 overflow-hidden">
        <InteractiveMap
          courts={courts}
          selectedId={selectedId}
          kingId={kingId}
          onSelect={setSelectedId}
          onViewportChange={onViewportChange}
          recenterSignal={recenter}
        />

        {/* 标题 + AI 生成（左上） */}
        <div className="pointer-events-none absolute left-3.5 top-3 z-20 flex items-center gap-2">
          <div className="rounded-[13px] border border-[var(--line)] bg-[rgba(9,24,17,0.6)] px-3 py-1.5 backdrop-blur-[14px]">
            <div className="text-[12.5px] font-medium leading-none text-[var(--accent)]">
              离你最近的空场
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.6)] px-2 py-[3px] text-[10px] font-medium text-[var(--txt-dim)] backdrop-blur-[10px]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </span>
            AI生成
          </span>
        </div>

        {/* 小地图 · 全局视角（右上） */}
        <div className="absolute right-3.5 top-3 z-20 h-[88px] w-[118px]">
          <MapOverview
            courts={courts}
            selectedId={selectedId}
            kingId={kingId}
            transform={mapT}
            vp={mapVp}
          />
        </div>

        {/* 重新居中 */}
        <button
          onClick={() => setRecenter((n) => n + 1)}
          className="absolute right-3.5 bottom-[58px] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.8)] backdrop-blur-[12px] shadow-[0_6px_18px_rgba(0,0,0,.4)] transition-transform active:scale-95"
          aria-label="重新居中"
        >
          <Crosshair size={18} className="text-[var(--accent)]" />
        </button>

        {/* 路线信息条（底部居中） */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.82)] px-3 py-2 backdrop-blur-[14px] shadow-[0_8px_24px_rgba(0,0,0,.45)]">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]">
              <Navigation
                size={12}
                strokeWidth={2.5}
                className="text-[#06241a]"
                fill="currentColor"
              />
            </span>
            <span className="text-[11.5px] text-[var(--txt-dim)]">
              已规划到
              <b className="mx-1 font-bold text-[var(--txt)]">{selected.name}</b>
              <span className="font-semibold text-[var(--accent)]">
                {selected.distanceKm}km
              </span>
              <span className="mx-1 text-[var(--txt-faint)]">·</span>
              驾车约 {drivingMinutes(selected.distanceKm)} 分钟
            </span>
          </div>
        </div>

        {/* 地图向卡片过渡的渐隐 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-[#08110c] to-transparent" />
      </section>

      {/* —— 下半部分：场馆预订卡片 —— */}
      <section className="shrink-0 pt-2.5">
        <VenueList
          optimal={optimal}
          secondary={secondary}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </section>

      {/* 给父级 BottomNav(78px) + ChatBox 胶囊(50px) + 缓冲留空 */}
      <div className="h-[150px] shrink-0" />
    </div>
  );
}
