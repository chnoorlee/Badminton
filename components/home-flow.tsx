"use client";

import { useRef, useState } from "react";
import {
  CardCarousel,
  type CardCarouselHandle,
} from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { FeedHeader } from "@/components/layout/feed-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ShoppingCard } from "@/components/cards/shopping-card";
import { TournamentCard } from "@/components/cards/tournament-card";
import { CoachingCard } from "@/components/cards/coaching-card";
import { VenueMapScreen } from "@/components/map/venue-map-screen";
import { KeyboardProvider } from "@/components/keyboard/keyboard-provider";
import { ChatBox } from "@/components/chat/chat-box";
import { PAGE_COUNT, CHAT_CONTEXTS } from "@/lib/chat-contexts";

/** 装备/赛事/教学三页共用的全屏版面:头部 + 球场背板 + 卡片内容 */
function CardScreen({
  children,
  backdropVariant = "illustrated",
}: {
  children: React.ReactNode;
  backdropVariant?: "illustrated" | "photo";
}) {
  return (
    <div className="absolute inset-0">
      <CourtBackdrop variant={backdropVariant} />
      <FeedHeader />
      <div
        className="absolute inset-x-0 bottom-0 z-20 px-[18px]"
        style={{ top: 90, paddingBottom: 96 }}
      >
        {children}
      </div>
    </div>
  );
}

interface HomeFlowProps {
  /** 默认停在哪一页:0=装备 1=赛事 2=场馆 3=教学 */
  initialIndex?: number;
}

/**
 * 4 个全屏页 + 横向滑动手势 + 底部点点跳转。
 * 复用 CardCarousel 的 scroll-snap 手势引擎,fullBleed 让 slide 不带 px-18,
 * 这样地图页可以真正全屏铺满。
 */
export function HomeFlow({ initialIndex = 2 }: HomeFlowProps) {
  const carouselRef = useRef<CardCarouselHandle>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <KeyboardProvider>
      <CardCarousel
        ref={carouselRef}
        initialIndex={initialIndex}
        onIndexChange={setActiveIndex}
        fullBleed
      >
        <CardScreen>
          <ShoppingCard />
        </CardScreen>
        <CardScreen backdropVariant="photo">
          <TournamentCard />
        </CardScreen>
        <VenueMapScreen />
        <CardScreen>
          <CoachingCard />
        </CardScreen>
      </CardCarousel>

      <BottomNav
        activeIndex={activeIndex}
        pageCount={PAGE_COUNT}
        onDotClick={(i) => carouselRef.current?.scrollToIndex(i)}
        dimmed={chatOpen}
      />

      <ChatBox
        open={chatOpen}
        onOpenChange={setChatOpen}
        context={CHAT_CONTEXTS[activeIndex] ?? CHAT_CONTEXTS[2]}
      />
    </KeyboardProvider>
  );
}
