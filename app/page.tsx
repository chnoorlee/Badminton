import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { CardCarousel } from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { FeedHeader } from "@/components/layout/feed-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { ShoppingCard } from "@/components/cards/shopping-card";
import { TournamentCard } from "@/components/cards/tournament-card";
import { VenueCard } from "@/components/cards/venue-card";
import { CoachingCard } from "@/components/cards/coaching-card";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <IPhoneFrame>
      <FeedHeader />
      <BottomNav />

      <CourtBackdrop />

      <div
        className="absolute inset-x-0 bottom-0 z-20 flex flex-col"
        style={{ top: 90, paddingBottom: 96 }}
      >
        <CardCarousel initialIndex={1}>
          <ShoppingCard />
          <TournamentCard />
          <VenueCard />
          <CoachingCard />
        </CardCarousel>

        <div className="flex gap-3 px-[18px] shrink-0">
          <Button
            className="flex-1 h-[46px] rounded-[14px] border-none text-[14px] font-semibold text-[var(--txt-dim)] transition-all hover:bg-white/15"
            style={{ background: "rgba(255,255,255,.1)" }}
          >
            不感兴趣
          </Button>
          <Button
            className="flex-1 h-[46px] rounded-[14px] border-none text-[14px] font-semibold text-[#06241a] transition-all hover:brightness-110"
            style={{
              background: "linear-gradient(135deg, var(--accent), #1ab882)",
              boxShadow: "0 0 20px var(--accent-glow)",
            }}
          >
            查看详情
          </Button>
        </div>
      </div>
    </IPhoneFrame>
  );
}
