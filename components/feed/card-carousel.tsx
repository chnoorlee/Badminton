"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { cn } from "@/lib/utils";

interface CardCarouselProps {
  children: React.ReactNode;
  className?: string;
  initialIndex?: number;
}

export function CardCarousel({ children, className, initialIndex = 0 }: CardCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const childCount = Array.isArray(children) ? children.length : 1;

  const updateDots = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(idx);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateDots, { passive: true });
    return () => el.removeEventListener("scroll", updateDots);
  }, [updateDots]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || initialIndex === 0) return;
    el.scrollTo({ left: initialIndex * el.clientWidth });
  }, [initialIndex]);

  return (
    <div className={cn("flex flex-col min-h-0", className)}>
      <div
        ref={scrollRef}
        className="overflow-x-auto snap-x snap-mandatory hide-scrollbar min-h-0 flex-1 max-w-full"
      >
        <div className="flex h-full">
          {Array.isArray(children)
            ? children.map((child, i) => (
                <div
                  key={i}
                  className="w-full shrink-0 snap-start snap-always px-[18px] h-full overflow-hidden"
                >
                  {child}
                </div>
              ))
            : children}
        </div>
      </div>

      {/* Dot indicators */}
      {childCount > 1 && (
        <div className="flex items-center justify-center gap-[5px] py-2 shrink-0">
          {Array.from({ length: childCount }).map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-[3px] rounded-[2px] transition-all duration-300",
                i === activeIndex
                  ? "w-[26px] animate-dot-pulse"
                  : "w-[18px] bg-white/22 cursor-pointer"
              )}
              style={
                i === activeIndex
                  ? {
                      background: "linear-gradient(90deg, var(--accent), #7af7c8)",
                      boxShadow: "0 0 8px var(--accent-glow)",
                    }
                  : undefined
              }
              onClick={() => {
                scrollRef.current?.scrollTo({
                  left: i * scrollRef.current.clientWidth,
                  behavior: "smooth",
                });
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
