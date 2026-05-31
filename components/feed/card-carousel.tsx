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

function updateTransforms(el: HTMLDivElement) {
  const track = el.children[0] as HTMLElement;
  if (!track) return;
  const cards = track.children as HTMLCollectionOf<HTMLElement>;
  const vw = el.clientWidth;
  const scrollCenter = el.scrollLeft + vw / 2;

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const progress = (cardCenter - scrollCenter) / vw;
    const abs = Math.min(Math.abs(progress), 1.5);

    const scale = 1 - abs * 0.06;
    const opacity = 1 - abs * 0.35;

    card.style.transform = `scale(${scale})`;
    card.style.opacity = `${opacity}`;
    card.style.transition = "transform 120ms ease-out, opacity 120ms ease-out";
    card.style.willChange = "transform, opacity";
  }
}

export const CardCarousel = forwardRef<CardCarouselHandle, CardCarouselProps>(
  function CardCarousel(
    { children, className, initialIndex = 0, onIndexChange, fullBleed = false },
    ref,
  ) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [ready, setReady] = useState(false);
    const childCount = Array.isArray(children) ? children.length : 1;
    const rafRef = useRef(0);

    const updateIndex = useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      const idx = Math.round(el.scrollLeft / el.clientWidth);
      onIndexChange?.(idx);
    }, [onIndexChange]);

    const onScroll = useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        updateTransforms(el);
        updateIndex();
      });
    }, [updateIndex]);

    useLayoutEffect(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (initialIndex !== 0) {
        el.scrollLeft = initialIndex * el.clientWidth;
      }
      setReady(true);
      updateTransforms(el);
    }, [initialIndex]);

    useEffect(() => {
      const el = scrollRef.current;
      if (!el) return;
      el.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        el.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(rafRef.current);
      };
    }, [onScroll]);

    useImperativeHandle(ref, () => ({
      scrollToIndex(index: number) {
        scrollRef.current?.scrollTo({
          left: index * scrollRef.current.clientWidth,
          behavior: "smooth",
        });
      },
    }));

    /* —— 鼠标拖拽分页(桌面端) —— */
    const drag = useRef<{
      startX: number;
      startScroll: number;
      moved: boolean;
    } | null>(null);

    const onPointerDown = useCallback((e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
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

    const snapToNearest = useCallback(() => {
      const el = scrollRef.current;
      if (!el) return;
      const idx = Math.round(el.scrollLeft / el.clientWidth);
      const target = Math.max(0, Math.min(childCount - 1, idx));
      el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
    }, [childCount]);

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
  }
);
