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
import { ChatBox, type ChatContext } from "@/components/chat/chat-box";

const PAGE_COUNT = 4;

/** 与 4 段流顺序一一对应:装备 · 赛事 · 场馆 · 教学 */
const CHAT_CONTEXTS: ChatContext[] = [
  { hint: "想换装备?问问 AI 球友该买啥", placeholder: "聊聊球拍 / 球线 / 球鞋…" },
  { hint: "想找比赛打?AI 帮你挑赛事", placeholder: "问问报名 / 赛程 / 对手…" },
  { hint: "今晚去哪打?让 AI 帮你找场馆", placeholder: "问问订场 / 距离 / 价格…" },
  { hint: "技术卡壳?让 AI 球友拆解动作", placeholder: "问问杀球 / 步法 / 反手…" },
];

/** 装备/赛事/教学三页共用的全屏版面:头部 + 球场背板 + 卡片内容 */
function CardScreen({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0">
      <CourtBackdrop />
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
        <CardScreen>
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
