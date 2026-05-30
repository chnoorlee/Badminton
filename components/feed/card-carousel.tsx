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
  /** 全屏页流:slide 取消 px-[18px] 内边距,内容自身负责安全区 */
  fullBleed?: boolean;
}

export interface CardCarouselHandle {
  scrollToIndex: (index: number) => void;
}

/** 判定为「横向拖拽」而非点击/竖向滚动的最小位移阈值(px) */
const DRAG_THRESHOLD = 6;

export const CardCarousel = forwardRef<CardCarouselHandle, CardCarouselProps>(
  function CardCarousel(
    { children, className, initialIndex = 0, onIndexChange, fullBleed = false },
    ref,
  ) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    const childCount = Array.isArray(children) ? children.length : 1;

    const updateIndex = useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      const idx = Math.round(el.scrollLeft / el.clientWidth);
      onIndexChange?.(idx);
    }, [onIndexChange]);

    useLayoutEffect(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (initialIndex !== 0) {
        el.scrollLeft = initialIndex * el.clientWidth;
      }
      setReady(true);
    }, [initialIndex]);

    useEffect(() => {
      const el = scrollRef.current;
      if (!el) return;
      el.addEventListener("scroll", updateIndex, { passive: true });
      return () => el.removeEventListener("scroll", updateIndex);
    }, [updateIndex]);

    const snapToNearest = useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      const idx = Math.round(el.scrollLeft / el.clientWidth);
      const target = Math.max(0, Math.min(childCount - 1, idx));
      el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
    }, [childCount]);

    useImperativeHandle(ref, () => ({
      scrollToIndex(index: number) {
        scrollRef.current?.scrollTo({
          left: index * scrollRef.current.clientWidth,
          behavior: "smooth",
        });
      },
    }));

    /* —— 鼠标拖拽分页(桌面端) ——
       CSS scroll-snap 容器原生只响应触摸 / 触控板 / 滚轮,鼠标按住拖动不会滚动。
       这里在「容器层」补齐鼠标拖拽:拖动期间临时关掉 snap 直接改 scrollLeft,
       松手后平滑吸附到最近页。因为监听挂在滚动容器上,即便子元素(地图等)
       自行 setPointerCapture,也不影响这条以鼠标事件为主的分页通道。
       触摸 / 触控板 / 滚轮继续走原生 scroll-snap,不受影响。 */
    const drag = useRef<{
      startX: number;
      startScroll: number;
      moved: boolean;
    } | null>(null);

    const onPointerDown = useCallback((e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return; // 仅接管鼠标,触摸交给原生
      const el = scrollRef.current;
      if (!el) return;
      drag.current = {
        startX: e.clientX,
        startScroll: el.scrollLeft,
        moved: false,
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
        el.style.scrollSnapType = "none";
        el.setPointerCapture(e.pointerId);
      }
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
        if (d.moved) {
          el.style.scrollSnapType = "";
          snapToNearest();
          // 抑制拖拽结束瞬间的 click,避免误触地图展开 / 卡片选中
          const stop = (ev: Event) => {
            ev.stopPropagation();
            ev.preventDefault();
          };
          el.addEventListener("click", stop, { capture: true, once: true });
        }
      },
      [snapToNearest],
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
            "overflow-x-auto snap-x snap-mandatory hide-scrollbar min-h-0 flex-1 max-w-full transition-opacity duration-150",
            ready ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="flex h-full">
            {Array.isArray(children)
              ? children.map((child, i) => (
                  <div
                    key={i}
                    className={cn(
                      "relative w-full shrink-0 snap-start snap-always h-full overflow-hidden",
                      fullBleed ? "" : "px-[18px]",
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
  }
);
