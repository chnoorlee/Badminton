import { VideoFeed, VideoScreen } from "@/components/feed/video-feed";
import { CardCarousel } from "@/components/feed/card-carousel";
import { CourtBackdrop } from "@/components/feed/court-backdrop";
import { VideoPlaceholder } from "@/components/feed/video-placeholder";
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
        {/* Video 1: Regular badminton video */}
        <VideoScreen>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, #1a4731 0%, #0d2818 40%, #0a1f14 70%, #070e0a 100%)",
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[120px] opacity-60">🏸</span>
            </div>
          </div>
          <FeedHeader />
          <VideoPlaceholder
            emoji="🏸"
            title="杀球要点：手腕爆发力是关键"
            subtitle="跟着国家队教练学发力技巧 #羽毛球教学"
            username="羽毛球教练老王"
            likes="12.3w"
            comments="3456"
          />
          <BottomNav />
        </VideoScreen>

        {/* Video 2: Another regular video */}
        <VideoScreen>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, #2d6a4f 0%, #1b4332 30%, #081c15 70%, #070e0a 100%)",
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[120px] opacity-60">🏆</span>
            </div>
          </div>
          <FeedHeader />
          <VideoPlaceholder
            emoji="🏆"
            title="石宇奇 2026 全英赛决赛精彩集锦"
            subtitle="最后一球绝了！反转太刺激 #苏迪曼杯"
            username="羽球赛事集锦"
            likes="45.6w"
            comments="1.2w"
          />
          <BottomNav />
        </VideoScreen>

        {/* Video 3: THE AI CARD EXPERIENCE (horizontal carousel) */}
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

        {/* Video 4: Regular video */}
        <VideoScreen>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(200deg, #264653 0%, #1a3a4a 30%, #0d1f2d 60%, #070e0a 100%)",
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[120px] opacity-60">💪</span>
            </div>
          </div>
          <FeedHeader />
          <VideoPlaceholder
            emoji="💪"
            title="羽毛球体能训练：核心力量怎么练"
            subtitle="每天10分钟，杀球更有力 #羽毛球训练"
            username="运动康复师小李"
            likes="8.7w"
            comments="2134"
          />
          <BottomNav />
        </VideoScreen>
      </VideoFeed>
    </main>
  );
}
