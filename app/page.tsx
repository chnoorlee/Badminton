"use client";

import { useRef, useState, useCallback } from "react";
import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { CardCarousel, type CardCarouselHandle } from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { FeedHeader } from "@/components/layout/feed-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ShoppingCard } from "@/components/cards/shopping-card";
import { TournamentCard } from "@/components/cards/tournament-card";
import { VenueCard } from "@/components/cards/venue-card";
import { CoachingCard } from "@/components/cards/coaching-card";

const PAGE_COUNT = 4;

export default function Home() {
  const carouselRef = useRef<CardCarouselHandle>(null);
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <IPhoneFrame>
      <FeedHeader />
      <BottomNav
        activeIndex={activeIndex}
        pageCount={PAGE_COUNT}
        onDotClick={(i) => carouselRef.current?.scrollToIndex(i)}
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
          <CoachingCard />
        </CardCarousel>
      </div>
    </IPhoneFrame>
  );
}
