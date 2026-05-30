"use client";

import { useRef, useEffect, useLayoutEffect, useState, useCallback, forwardRef, useImperativeHandle } from "react";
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

    useImperativeHandle(ref, () => ({
      scrollToIndex(index: number) {
        scrollRef.current?.scrollTo({
          left: index * scrollRef.current.clientWidth,
          behavior: "smooth",
        });
      },
    }));

    return (
      <div className={cn("flex flex-col min-h-0 h-full", className)}>
        <div
          ref={scrollRef}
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
