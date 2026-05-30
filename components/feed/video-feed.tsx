"use client";

import { useRef, useEffect, useState, useCallback } from "react";

interface VideoFeedProps {
  children: React.ReactNode;
  onIndexChange?: (index: number) => void;
}

export function VideoFeed({ children, onIndexChange }: VideoFeedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateIndex = useCallback(
    (index: number) => {
      setActiveIndex(index);
      onIndexChange?.(index);
    },
    [onIndexChange]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const height = container.clientHeight;
      const newIndex = Math.round(scrollTop / height);
      if (newIndex !== activeIndex) {
        updateIndex(newIndex);
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [activeIndex, updateIndex]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar"
    >
      {children}
    </div>
  );
}

export function VideoScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-full w-full snap-start snap-always flex-shrink-0 overflow-hidden">
      {children}
    </div>
  );
}
