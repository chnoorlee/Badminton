"use client";

import { useRef, useState } from "react";
import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { CardCarousel, type CardCarouselHandle } from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { FeedHeader } from "@/components/layout/feed-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ShoppingCard } from "@/components/cards/shopping-card";
import { TournamentCard } from "@/components/cards/tournament-card";
import { VenueCard } from "@/components/cards/venue-card";
import { CoachingIndex } from "@/components/cards/coaching-index";
import { KeyboardProvider } from "@/components/keyboard/keyboard-provider";
import { ChatBox, type ChatContext } from "@/components/chat/chat-box";

const PAGE_COUNT = 4;

/** 与下方轮播卡片顺序一一对应:装备 · 赛事 · 场馆 · 教学 */
const CHAT_CONTEXTS: ChatContext[] = [
  { hint: "想换装备?问问 AI 球友该买啥", placeholder: "聊聊球拍 / 球线 / 球鞋…" },
  { hint: "想找比赛打?AI 帮你挑赛事", placeholder: "问问报名 / 赛程 / 对手…" },
  { hint: "今晚去哪打?让 AI 帮你找场馆", placeholder: "问问订场 / 距离 / 价格…" },
  { hint: "技术卡壳?让 AI 球友拆解动作", placeholder: "问问杀球 / 步法 / 反手…" },
];

export default function Home() {
  const carouselRef = useRef<CardCarouselHandle>(null);
  const [activeIndex, setActiveIndex] = useState(1);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <IPhoneFrame>
      <KeyboardProvider>
        <FeedHeader />
        <BottomNav
          activeIndex={activeIndex}
          pageCount={PAGE_COUNT}
          onDotClick={(i) => carouselRef.current?.scrollToIndex(i)}
          dimmed={chatOpen}
        />
        <CourtBackdrop />
        <div
          className="absolute inset-x-0 bottom-0 z-20"
          style={{ top: 90, paddingBottom: 96 }}
        >
          <CardCarousel
            ref={carouselRef}
            initialIndex={1}
            onIndexChange={setActiveIndex}
          >
            <ShoppingCard />
            <TournamentCard />
            <VenueCard />
            <CoachingIndex />
          </CardCarousel>
        </div>
        <ChatBox
          open={chatOpen}
          onOpenChange={setChatOpen}
          context={CHAT_CONTEXTS[activeIndex] ?? CHAT_CONTEXTS[0]}
        />
      </KeyboardProvider>
    </IPhoneFrame>
  );
}
