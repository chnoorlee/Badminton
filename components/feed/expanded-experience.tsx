"use client";

import { useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ChatBox, type ChatContext } from "@/components/chat/chat-box";
import { CoachingIndex } from "@/components/cards/coaching-index";
import { ShoppingCard } from "@/components/cards/shopping-card";
import { TournamentCard } from "@/components/cards/tournament-card";
import { VenueCard } from "@/components/cards/venue-card";
import { CardCarousel, type CardCarouselHandle } from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Button } from "@/components/ui/button";

interface ExpandedExperienceProps {
  initialIndex: number;
  chatContext: ChatContext;
  variation: number;
  onBack: () => void;
}

export function ExpandedExperience({ initialIndex, chatContext, variation, onBack }: ExpandedExperienceProps) {
  const carouselRef = useRef<CardCarouselHandle>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="absolute inset-0 animate-card-reveal">
      <CourtBackdrop />
      <div className="absolute inset-x-0 top-[52px] z-40 flex items-center justify-between px-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="rounded-full bg-black/25 text-white backdrop-blur-xl">
          <ArrowLeft data-icon="inline-start" /> 返回信息流
        </Button>
      </div>
      <BottomNav
        activeIndex={activeIndex}
        pageCount={4}
        onDotClick={(index) => carouselRef.current?.scrollToIndex(index)}
        dimmed={chatOpen}
      />
      <div className="absolute inset-x-0 bottom-0 z-20 pt-2" style={{ top: 88, paddingBottom: 96 }}>
        <CardCarousel
          ref={carouselRef}
          initialIndex={initialIndex}
          onIndexChange={setActiveIndex}
          className="touch-pan-x"
        >
          <ShoppingCard />
          <TournamentCard />
          <VenueCard variation={variation} />
          <CoachingIndex />
        </CardCarousel>
      </div>
      <ChatBox open={chatOpen} onOpenChange={setChatOpen} context={chatContext} />
    </div>
  );
}
