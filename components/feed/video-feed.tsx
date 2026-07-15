"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

interface VideoFeedProps {
  children: React.ReactNode;
  onIndexChange?: (index: number) => void;
}

export interface VideoFeedHandle {
  scrollToIndex: (index: number, behavior?: ScrollBehavior) => void;
}

export const VideoFeed = forwardRef<VideoFeedHandle, VideoFeedProps>(
function VideoFeed({ children, onIndexChange }, ref) {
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

  useImperativeHandle(ref, () => ({
    scrollToIndex(index, behavior = "smooth") {
      const container = containerRef.current;
      if (!container) return;
      container.scrollTo({ top: index * container.clientHeight, behavior });
    },
  }));

  return (
    <div
      ref={containerRef}
      className="hide-scrollbar h-full w-full snap-y snap-mandatory overflow-y-scroll overscroll-y-contain touch-pan-y"
    >
      {children}
    </div>
  );
});

export function VideoScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-full w-full flex-shrink-0 snap-start snap-always overflow-hidden">
      {children}
    </div>
  );
}
