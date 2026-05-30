import { GlassPanel, CardHead, AiQuote } from "@/components/ui/glass-panel";
import { Badge } from "@/components/ui/badge";
import {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
} from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

export function CoachingCard() {
  return (
    <section>
      <CardHead
        title="教学 · 进阶之路"
        subtitle="根据你的弱点精准提升"
      />

      {/* Weakness analysis */}
      <GlassPanel className="stagger-1">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-sm">📊</span>
          <span className="text-[11.5px] font-bold">AI 技术诊断</span>
        </div>
        <p className="text-[10.5px] leading-relaxed text-[var(--txt-dim)]">
          反手高远球到位率 <b className="font-bold text-[var(--pink)]">40%</b>（低于均值 65%），建议重点练习。网前搓球手感不错，可继续强化。
        </p>
      </GlassPanel>

      {/* Course 1 - in progress */}
      <GlassPanel className="stagger-2">
        <div className="flex gap-2 pb-2">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🎓
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold leading-snug">
              反手高远球 · 从入门到实战
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--txt-dim)]">
              <span>张宁</span>
              <span className="text-[var(--line)]">·</span>
              <span>8 节课</span>
              <Badge className="rounded-[4px] bg-[var(--accent)]/15 px-1 py-[1px] text-[9px] text-[var(--accent)] border-none h-auto">
                中阶
              </Badge>
            </div>
          </div>
        </div>
        <Separator className="bg-[var(--line)]" />
        <div className="mt-1.5">
          <Progress value={25} className="flex-col gap-1">
            <div className="flex justify-between text-[10px] text-[var(--txt-dim)]">
              <ProgressLabel className="text-[10px] text-[var(--txt-dim)] p-0">学习进度</ProgressLabel>
              <span className="text-[10px] text-[var(--accent)]">2 / 8</span>
            </div>
            <ProgressTrack className="h-[5px] bg-white/12 overflow-hidden rounded-full">
              <ProgressIndicator
                className="rounded-full relative"
                style={{
                  width: "25%",
                  background: "linear-gradient(90deg, var(--accent), #7af7c8)",
                  boxShadow: "0 0 8px var(--accent-glow)",
                }}
              />
            </ProgressTrack>
          </Progress>
        </div>
      </GlassPanel>

      {/* Course 2 + Daily plan */}
      <GlassPanel className="stagger-3">
        <div className="flex gap-2 pb-2">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-base"
            style={{ background: "linear-gradient(135deg, #2a8f63, #134d34)" }}
          >
            🏅
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11.5px] font-bold leading-snug">
              网前搓球精细化训练
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--txt-dim)]">
              <span>李宗伟</span>
              <span className="text-[var(--line)]">·</span>
              <span>5 节课</span>
              <Badge className="rounded-[4px] bg-[var(--pink)]/15 px-1 py-[1px] text-[9px] text-[var(--pink)] border-none h-auto">
                高阶
              </Badge>
            </div>
          </div>
        </div>
        <Separator className="bg-[var(--line)]" />
        <div className="pt-2">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm">⚡</span>
            <span className="text-[11px] font-bold">今日训练</span>
            <span className="text-[9px] text-[var(--txt-faint)]">约15分钟</span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--txt-dim)]">
              <span>🔄</span><span>反手挥拍 × 50 次</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--txt-dim)]">
              <span>🏃</span><span>前后场步伐 × 3 组</span>
            </div>
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
