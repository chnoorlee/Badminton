"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ChatBox } from "@/components/chat/chat-box";
import { AiAnalysis } from "@/components/feed/ai-analysis";
import { DemoControls } from "@/components/feed/demo-controls";
import { ExpandedExperience } from "@/components/feed/expanded-experience";
import { InsightCard } from "@/components/feed/insight-card";
import { OnboardingDialog } from "@/components/feed/onboarding-dialog";
import { SceneSwitcher } from "@/components/feed/scene-switcher";
import { VideoFeed, VideoScreen, type VideoFeedHandle } from "@/components/feed/video-feed";
import { VideoPlaceholder } from "@/components/feed/video-placeholder";
import { KeyboardProvider } from "@/components/keyboard/keyboard-provider";
import { BottomNav } from "@/components/layout/bottom-nav";
import { FeedHeader } from "@/components/layout/feed-header";
import { IPhoneFrame } from "@/components/layout/iphone-frame";
import { Toaster } from "@/components/ui/sonner";
import {
  formatLastVisit,
  markSceneJoined,
  readDemoMode,
  readJoinedScenes,
  registerVisit,
  resetLocalMemory,
  saveDemoMode,
} from "@/lib/local-memory";
import {
  FEED_VIDEOS,
  SCENE_CARDS,
  sceneForCurrentHour,
  type SceneId,
} from "@/lib/mock-data";

type ViewMode = "feed" | "expanded";

export default function Home() {
  const feedRef = useRef<VideoFeedHandle>(null);
  const [scene, setScene] = useState<SceneId>("after-work");
  const [viewMode, setViewMode] = useState<ViewMode>("feed");
  const [feedIndex, setFeedIndex] = useState(0);
  const [analysisReady, setAnalysisReady] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [joinedScenes, setJoinedScenes] = useState<SceneId[]>([]);
  const [variation, setVariation] = useState(0);
  const [lastVisitLabel, setLastVisitLabel] = useState("正在看看有什么新变化…");

  const card = SCENE_CARDS[scene];
  const chatContext = {
    hint: card.chatHint,
    placeholder: card.chatPlaceholder,
  };

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setScene(sceneForCurrentHour(new Date().getHours()));
      setJoinedScenes(readJoinedScenes());
      setDemoMode(readDemoMode());
      const visit = registerVisit();
      setVariation(visit.variation);
      setLastVisitLabel(formatLastVisit(visit.previousVisit));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const finishAnalysis = useCallback(() => setAnalysisReady(true), []);

  const setDemo = (enabled: boolean) => {
    setDemoMode(enabled);
    saveDemoMode(enabled);
    if (!enabled) return;

    setViewMode("feed");
    setScene("after-work");
    setAnalysisReady(false);
    feedRef.current?.scrollToIndex(0, "auto");
    toast("现在模拟下班时间 18:30，你刚走出公司…", {
      description: "继续看，AI 会在信息流里找到今晚适合你的球局。",
    });
    window.setTimeout(() => feedRef.current?.scrollToIndex(1), 420);
    window.setTimeout(() => feedRef.current?.scrollToIndex(2), 1080);
  };

  const switchScene = (next: SceneId) => {
    setScene(next);
    setAnalysisReady(false);
    setChatOpen(false);
  };

  const joinScene = () => {
    setJoinedScenes(markSceneJoined(scene));
    toast.success("已加入，等待搭子确认", {
      description: `${card.player.name}会收到你的约球邀请，位置已为你保留。`,
    });
  };

  const resetDemo = () => {
    resetLocalMemory();
    toast.success("演示数据已重置", { description: "刷新后会像第一次刷到一样。" });
    window.setTimeout(() => window.location.reload(), 500);
  };

  return (
    <>
      <DemoControls enabled={demoMode} onEnabledChange={setDemo} onReset={resetDemo} />
      <IPhoneFrame>
        <KeyboardProvider>
          <FeedHeader />

          {viewMode === "feed" ? (
            <>
              <VideoFeed
                ref={feedRef}
                onIndexChange={(index) => {
                  if (index === 2 && feedIndex !== 2) setAnalysisReady(false);
                  setFeedIndex(index);
                }}
              >
                {FEED_VIDEOS.map((video) => (
                  <VideoScreen key={video.id}>
                    <VideoPlaceholder {...video} />
                  </VideoScreen>
                ))}

                <VideoScreen>
                  <VideoPlaceholder {...FEED_VIDEOS[1]} compact />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.05)_0%,rgba(5,14,9,.72)_24%,#07110c_56%)]" />
                  <div className="absolute inset-x-0 top-[78px] z-30">
                    <SceneSwitcher value={scene} onValueChange={switchScene} />
                  </div>

                  {analysisReady ? (
                    <InsightCard
                      key={`${scene}-${variation}`}
                      data={card}
                      joined={joinedScenes.includes(scene)}
                      variation={variation}
                      lastVisitLabel={lastVisitLabel}
                      onExpand={() => {
                        setChatOpen(false);
                        setViewMode("expanded");
                      }}
                      onJoin={joinScene}
                    />
                  ) : feedIndex === 2 ? (
                    <AiAnalysis
                      key={`analysis-${scene}`}
                      messages={card.analysis}
                      runKey={scene}
                      onComplete={finishAnalysis}
                    />
                  ) : null}
                </VideoScreen>
              </VideoFeed>

              <BottomNav dimmed={chatOpen} />
              {feedIndex === 2 && analysisReady ? (
                <ChatBox open={chatOpen} onOpenChange={setChatOpen} context={chatContext} />
              ) : null}
              <OnboardingDialog enabled={feedIndex === 2 && analysisReady} />
            </>
          ) : (
            <ExpandedExperience
              initialIndex={card.expandedIndex}
              chatContext={chatContext}
              variation={variation}
              onBack={() => setViewMode("feed")}
            />
          )}
        </KeyboardProvider>
      </IPhoneFrame>
      <Toaster position="top-center" richColors closeButton />
    </>
  );
}
