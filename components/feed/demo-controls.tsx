"use client";

import { useRef } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";

interface DemoControlsProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  onReset: () => void;
}

export function DemoControls({ enabled, onEnabledChange, onReset }: DemoControlsProps) {
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelReset = () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = null;
  };

  return (
    <div className="fixed right-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/55 p-1.5 shadow-xl backdrop-blur-xl max-[880px]:right-3 max-[880px]:top-3">
      <Badge
        variant="ghost"
        onPointerDown={() => {
          resetTimer.current = setTimeout(onReset, 3000);
        }}
        onPointerUp={cancelReset}
        onPointerLeave={cancelReset}
        className="cursor-default text-white/45"
        title="长按 3 秒重置演示数据"
      >
        <RotateCcw /> 爆发吧小羽宙
      </Badge>
      <Toggle
        pressed={enabled}
        onPressedChange={onEnabledChange}
        aria-label="切换演示模式"
        className="rounded-full border border-white/10 bg-white/5 text-xs text-white/65 data-[state=on]:bg-[var(--accent)] data-[state=on]:text-[#06241a]"
      >
        <Sparkles /> 演示模式
      </Toggle>
    </div>
  );
}

