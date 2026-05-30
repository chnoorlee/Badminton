import { VideoFeed, VideoScreen } from "@/components/feed/video-feed";
import { CardCarousel } from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { FeedHeader } from "@/components/layout/feed-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { GameCard } from "@/components/cards/game-card";
import { ReviewCard } from "@/components/cards/review-card";
import { EquipmentCard } from "@/components/cards/equipment-card";
import { EventCard } from "@/components/cards/event-card";
import { RainGuideCard } from "@/components/cards/rain-guide-card";

export default function Home() {
  return (
    <main className="h-dvh w-full overflow-hidden">
      <VideoFeed>
        {/* Video 1: Main badminton experience with 5 cards */}
        <VideoScreen>
          <CourtBackdrop />
          <FeedHeader />

          <div className="absolute inset-0 z-20 flex flex-col justify-end pb-24">
            <CardCarousel>
              <GameCard />
              <ReviewCard />
              <EquipmentCard />
              <EventCard />
              <RainGuideCard />
            </CardCarousel>

            {/* Action buttons */}
            <div className="flex gap-3 px-[18px]">
              <button
                className="flex-1 h-[50px] rounded-[14px] border-none text-[15px] font-semibold text-[var(--txt-dim)]"
                style={{ background: "rgba(255,255,255,.1)" }}
              >
                不感兴趣
              </button>
              <button
                className="flex-1 h-[50px] rounded-[14px] border-none text-[15px] font-semibold text-[#06241a]"
                style={{ background: "var(--accent)" }}
              >
                查看详情
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-[var(--txt-faint)]">
              <span className="block text-xs">︿</span>
              上滑继续看视频
            </p>
          </div>

          <BottomNav />
        </VideoScreen>

        {/* Video 2: Second experience */}
        <VideoScreen>
          <CourtBackdrop />
          <FeedHeader />

          <div className="absolute inset-0 z-20 flex flex-col justify-end pb-24">
            <CardCarousel>
              <ReviewCard />
              <EquipmentCard />
              <GameCard />
            </CardCarousel>

            <div className="flex gap-3 px-[18px]">
              <button
                className="flex-1 h-[50px] rounded-[14px] border-none text-[15px] font-semibold text-[var(--txt-dim)]"
                style={{ background: "rgba(255,255,255,.1)" }}
              >
                不感兴趣
              </button>
              <button
                className="flex-1 h-[50px] rounded-[14px] border-none text-[15px] font-semibold text-[#06241a]"
                style={{ background: "var(--accent)" }}
              >
                查看详情
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-[var(--txt-faint)]">
              <span className="block text-xs">︿</span>
              上滑继续看视频
            </p>
          </div>

          <BottomNav />
        </VideoScreen>

        {/* Video 3: Third experience */}
        <VideoScreen>
          <CourtBackdrop />
          <FeedHeader />

          <div className="absolute inset-0 z-20 flex flex-col justify-end pb-24">
            <CardCarousel>
              <EventCard />
              <RainGuideCard />
              <EquipmentCard />
            </CardCarousel>

            <div className="flex gap-3 px-[18px]">
              <button
                className="flex-1 h-[50px] rounded-[14px] border-none text-[15px] font-semibold text-[var(--txt-dim)]"
                style={{ background: "rgba(255,255,255,.1)" }}
              >
                不感兴趣
              </button>
              <button
                className="flex-1 h-[50px] rounded-[14px] border-none text-[15px] font-semibold text-[#06241a]"
                style={{ background: "var(--accent)" }}
              >
                查看详情
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-[var(--txt-faint)]">
              <span className="block text-xs">︿</span>
              上滑继续看视频
            </p>
          </div>

          <BottomNav />
        </VideoScreen>
      </VideoFeed>
    </main>
  );
}
