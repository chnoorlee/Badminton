"use client";

import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SignalHigh, BatteryFull, Search, Minimize2 } from "lucide-react";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import {
  courts,
  rankedCourts,
  recommendedCourtId,
  bestValueCourtId,
  drivingMinutes,
} from "@/lib/courts";
import { InteractiveMap } from "@/components/map/interactive-map";
import { VenueList } from "@/components/map/venue-list";
import { CARD_SPRING as SPRING } from "@/lib/animation";

/** 展开后地图占整张屏(slide)的 5/8 ≈ 0.625;iPhoneFrame 内屏约 798px → ~498px */
const EXPANDED_HEIGHT_RATIO = 5 / 8;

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
  const [expanded, setExpanded] = useState(false);

  /** 实测 slide 高度(iPhone 内屏 ≈ 798px),用于把"5/8 屏高"换算成可过渡的 px 值 */
  const rootRef = useRef<HTMLDivElement>(null);
  const [slideH, setSlideH] = useState(798);
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.clientHeight;
      if (h > 0) setSlideH(h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** 点卡片或预订按钮:选中场馆 + 触发书签放大 */
  const onBook = useCallback((id: string) => {
    setSelectedId(id);
    setExpanded(true);
  }, []);

  const collapse = useCallback(() => setExpanded(false), []);

  const selected = courts.find((c) => c.id === selectedId) ?? optimal;

  const expandedHeightPx = Math.round(slideH * EXPANDED_HEIGHT_RATIO);

  return (
    <div
      ref={rootRef}
      className="relative flex h-full w-full flex-col"
    >
      <CourtBackdrop page="venue" />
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

      {/* —— 地图卡:同一张交互地图,容器尺寸丝滑放缩,内部 vp 跟随重新取景,UI 不切换 —— */}
      <div className="shrink-0 flex justify-center px-[18px] pt-2.5">
        <div
          className="relative shrink-0 overflow-hidden rounded-[20px] border border-[var(--line)] shadow-[0_10px_30px_rgba(0,0,0,.45),0_0_24px_rgba(34,224,161,0.06)]"
          style={{
            width: expanded ? "100%" : 300,
            height: expanded ? expandedHeightPx : 180,
            transition: `width ${SPRING}, height ${SPRING}`,
            willChange: "width, height",
          }}
        >
          {/* 同一张地图始终在场:容器一变大,InteractiveMap 通过 ResizeObserver 感知 vp,
              再用自带的 spring(0.62s)平滑重新取景,路线 / ¥ 牌 / 场馆名等元素都自然放缩 */}
          <div className="absolute inset-0">
            <InteractiveMap
              courts={courts}
              selectedId={selectedId}
              kingId={kingId}
              onSelect={setSelectedId}
            />
          </div>

          {/* 收起态:透明覆盖按钮接管点击 / 手势。
              这层在 InteractiveMap 之上,touch-action 显式为 manipulation:
              横滑会冒到 CardCarousel 完成翻页,轻点则触发展开。
              真正解决了 "InteractiveMap setPointerCapture 抢走手势导致只能滑一下" 的问题。 */}
          {!expanded && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="展开地图"
              className="absolute inset-0 z-20 cursor-zoom-in"
              style={{ touchAction: "manipulation" }}
            />
          )}

          {/* 缩小按钮:仅展开态显示 */}
          {expanded && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                collapse();
              }}
              className="absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.85)] backdrop-blur-[10px] shadow-[0_6px_18px_rgba(0,0,0,.4)] transition-transform active:scale-95"
              aria-label="缩小地图"
            >
              <Minimize2 size={16} className="text-[var(--accent)]" />
            </button>
          )}
        </div>
      </div>

      {/* —— 路线提示条:已规划到飞鸟羽毛球馆(去掉前置导航图标) —— */}
      <div className="shrink-0 flex justify-center px-4 py-2.5">
        <div className="rounded-full border border-[var(--line)] bg-[rgba(9,24,17,0.82)] px-3.5 py-2 backdrop-blur-[14px] shadow-[0_8px_24px_rgba(0,0,0,.45)]">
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

      {/* —— 场馆卡片列表(可滚动)。地图变高时,这块自然向下滑出可视区 —— */}
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto hide-scrollbar pt-1.5">
        <VenueList
          optimal={optimal}
          secondary={secondary}
          selectedId={selectedId}
          onSelect={onBook}
        />
      </div>

      {/* 给父级 BottomNav(78px) + ChatBox 胶囊(50px) + 缓冲留空 */}
      <div className="h-[150px] shrink-0" />
    </div>
  );
}
