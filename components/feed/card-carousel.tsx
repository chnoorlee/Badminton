"use client";

import {
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { cn } from "@/lib/utils";

interface CardCarouselProps {
  children: React.ReactNode;
  className?: string;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  /** 全屏页流:slide 取消 px-[14px] 内边距,内容自身负责安全区 */
  fullBleed?: boolean;
}

export interface CardCarouselHandle {
  scrollToIndex: (index: number) => void;
}

/** 判定为「横向拖拽」而非点击/竖向滚动的最小位移阈值(px) */
const DRAG_THRESHOLD = 6;
/** 滚动停止判定:最后一次 scroll 事件后多久开始吸附(ms) */
const SETTLE_DELAY = 110;
/** 轻甩阈值:指针/滚动速度超过该值(px/ms)即进位翻页,无需过半屏 */
const FLICK_VELOCITY = 0.5;
/** 自定义吸附动画时长(ms) */
const SNAP_DURATION = 420;

/** easeOutQuint:起步迅捷、尾段极缓,贴近苹果式书签缓动,翻页落位丝滑不生硬 */
function easeOutQuint(t: number) {
  return 1 - Math.pow(1 - t, 5);
}

/**
 * 全屏横向分页:统一鼠标拖拽 / 触控板双指滑动 / 触摸滑动三种手势,
 * 并用一条自定义 easeOutQuint 缓动驱动吸附动画,保证过渡顺滑一致。
 *
 * 设计要点:容器仍是原生 `overflow-x-auto`,
 * - 触摸 / 触控板双指横滑 → 原生横向滚动跟手,停手后由 JS 按速度+距离吸附到目标页;
 * - 鼠标按住拖拽 → 指针事件直接改 scrollLeft 跟手,松手按速度+距离吸附;
 * - 底部点点跳转 → 同一条缓动平滑滚动。
 * 不再使用 CSS scroll-snap(其吸附时长/曲线无法定制),改由 rAF 自绘动画,
 * 因此地图页的 setPointerCapture / 滚轮缩放、场馆列表的纵向滚动都不受影响。
 */
export const CardCarousel = forwardRef<CardCarouselHandle, CardCarouselProps>(
  function CardCarousel(
    { children, className, initialIndex = 0, onIndexChange, fullBleed = false },
    ref,
  ) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    const childCount = Array.isArray(children) ? children.length : 1;

    // —— 引擎内部状态(用 ref 持有,避免事件闭包过期 / 触发重渲染) ——
    const rafRef = useRef<number | null>(null);
    const animatingRef = useRef(false);
    const draggingRef = useRef(false);
    const settleTimer = useRef<number | null>(null);
    const activeIndexRef = useRef(initialIndex);
    /** 最近一次 scroll 采样,用于估算松手速度(触摸/触控板) */
    const sample = useRef<{ left: number; t: number } | null>(null);
    const velocity = useRef(0);
    /** 鼠标拖拽态 */
    const drag = useRef<{
      startX: number;
      startScroll: number;
      moved: boolean;
      lastX: number;
      lastT: number;
      vel: number;
    } | null>(null);

    const clampIndex = useCallback(
      (i: number) => Math.max(0, Math.min(childCount - 1, i)),
      [childCount],
    );

    const updateIndex = useCallback(() => {
      const el = scrollRef.current;
      if (!el || el.clientWidth === 0) return;
      const idx = clampIndex(Math.round(el.scrollLeft / el.clientWidth));
      if (idx !== activeIndexRef.current) {
        activeIndexRef.current = idx;
        onIndexChange?.(idx);
      }
    }, [clampIndex, onIndexChange]);

    /** rAF 自绘平滑滚动到目标 scrollLeft,统一缓动曲线 */
    const animateTo = useCallback(
      (targetLeft: number) => {
        const el = scrollRef.current;
        if (!el) return;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        const startLeft = el.scrollLeft;
        const dist = targetLeft - startLeft;
        if (Math.abs(dist) < 0.5) {
          el.scrollLeft = targetLeft;
          animatingRef.current = false;
          updateIndex();
          return;
        }
        const startT = performance.now();
        animatingRef.current = true;
        const step = (now: number) => {
          const p = Math.min(1, (now - startT) / SNAP_DURATION);
          el.scrollLeft = startLeft + dist * easeOutQuint(p);
          updateIndex();
          if (p < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            rafRef.current = null;
            animatingRef.current = false;
          }
        };
        rafRef.current = requestAnimationFrame(step);
      },
      [updateIndex],
    );

    const animateToIndex = useCallback(
      (index: number) => {
        const el = scrollRef.current;
        if (!el) return;
        animateTo(clampIndex(index) * el.clientWidth);
      },
      [animateTo, clampIndex],
    );

    /** 触摸/触控板滚动停止后:按落点+速度吸附到目标页 */
    const settle = useCallback(() => {
      const el = scrollRef.current;
      if (!el || animatingRef.current || draggingRef.current) return;
      const w = el.clientWidth;
      if (w === 0) return;
      const raw = el.scrollLeft / w;
      const v = velocity.current;
      let target = Math.round(raw);
      if (Math.abs(v) > FLICK_VELOCITY) {
        // 残余速度方向决定进位:向左滑(v>0,scrollLeft 增大)→ 下一页
        target = v > 0 ? Math.ceil(raw) : Math.floor(raw);
      }
      velocity.current = 0;
      sample.current = null;
      animateToIndex(target);
    }, [animateToIndex]);

    const onScroll = useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      updateIndex();
      // 自绘动画 / 鼠标拖拽各自管理落位,跳过被动吸附
      if (animatingRef.current || draggingRef.current) return;
      const now = performance.now();
      const prev = sample.current;
      if (prev && now > prev.t) {
        velocity.current = (el.scrollLeft - prev.left) / (now - prev.t);
      }
      sample.current = { left: el.scrollLeft, t: now };
      if (settleTimer.current != null) clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(settle, SETTLE_DELAY);
    }, [updateIndex, settle]);

    useLayoutEffect(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (initialIndex !== 0) {
        el.scrollLeft = initialIndex * el.clientWidth;
      }
      activeIndexRef.current = initialIndex;
      setReady(true);
    }, [initialIndex]);

    useEffect(() => {
      const el = scrollRef.current;
      if (!el) return;
      el.addEventListener("scroll", onScroll, { passive: true });
      return () => el.removeEventListener("scroll", onScroll);
    }, [onScroll]);

    // 卸载时清理动画帧与定时器
    useEffect(() => {
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (settleTimer.current != null) clearTimeout(settleTimer.current);
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        scrollToIndex(index: number) {
          if (settleTimer.current != null) clearTimeout(settleTimer.current);
          drag.current = null;
          draggingRef.current = false;
          animateToIndex(index);
        },
      }),
      [animateToIndex],
    );

    /* —— 鼠标拖拽分页(桌面端) ——
       原生横向滚动只响应触摸 / 触控板 / 滚轮,鼠标按住拖动不会滚动。
       这里在容器层补齐鼠标拖拽:拖动期间直接改 scrollLeft 跟手,
       松手后按位移+速度吸附到目标页(支持轻甩快速翻页)。
       监听挂在滚动容器、且仅接管 mouse 指针,
       因此子元素(地图)自行 setPointerCapture 的触摸手势完全不受影响。 */
    const onPointerDown = useCallback((e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return; // 仅接管鼠标,触摸/触控板交给原生
      const el = scrollRef.current;
      if (!el) return;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        animatingRef.current = false;
      }
      if (settleTimer.current != null) clearTimeout(settleTimer.current);
      const now = performance.now();
      drag.current = {
        startX: e.clientX,
        startScroll: el.scrollLeft,
        moved: false,
        lastX: e.clientX,
        lastT: now,
        vel: 0,
      };
    }, []);

    const onPointerMove = useCallback((e: React.PointerEvent) => {
      const d = drag.current;
      const el = scrollRef.current;
      if (!d || !el) return;
      const dx = e.clientX - d.startX;
      if (!d.moved) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        d.moved = true;
        draggingRef.current = true;
        el.setPointerCapture(e.pointerId);
      }
      const now = performance.now();
      const dt = now - d.lastT;
      if (dt > 0) d.vel = (e.clientX - d.lastX) / dt;
      d.lastX = e.clientX;
      d.lastT = now;
      el.scrollLeft = d.startScroll - dx;
    }, []);

    const endDrag = useCallback(
      (e: React.PointerEvent) => {
        const d = drag.current;
        const el = scrollRef.current;
        drag.current = null;
        if (!d || !el) return;
        if (el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
        if (!d.moved) return;
        draggingRef.current = false;

        const w = el.clientWidth;
        const startIndex = Math.round(d.startScroll / w);
        const raw = el.scrollLeft / w;
        let target = Math.round(raw);
        // 轻甩:指针速度方向决定翻页(vel<0 向左拖 → 下一页)
        if (Math.abs(d.vel) > FLICK_VELOCITY) {
          target = d.vel < 0 ? startIndex + 1 : startIndex - 1;
        }
        animateToIndex(target);

        // 抑制拖拽结束瞬间的 click,避免误触地图展开 / 卡片选中
        const stop = (ev: Event) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        el.addEventListener("click", stop, { capture: true, once: true });
      },
      [animateToIndex],
    );

    return (
      <div className={cn("flex flex-col min-h-0 h-full", className)}>
        <div
          ref={scrollRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn(
            "overflow-x-auto hide-scrollbar min-h-0 flex-1 max-w-full transition-opacity duration-150",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="flex h-full">
            {Array.isArray(children)
              ? children.map((child, i) => (
                  <div
                    key={i}
                    className={cn(
                      "relative w-full shrink-0 h-full overflow-hidden",
                      fullBleed ? "" : "px-[14px]",
                    )}
                  >
                    {child}
                  </div>
                ))
              : children}
          </div>
        </div>
      </div>
    );
  },
);
