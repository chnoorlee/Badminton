"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface AiAnalysisProps {
  messages: string[];
  runKey: string;
  onComplete: () => void;
}

export function AiAnalysis({ messages, runKey, onComplete }: AiAnalysisProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const nextIndex = Math.min(messages.length - 1, Math.floor(elapsed / 280));
      setMessageIndex(nextIndex);
      setTypedLength(Math.max(1, Math.floor((elapsed % 280) / 24)));
    }, 24);
    const complete = window.setTimeout(onComplete, 880);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(complete);
    };
  }, [messages, onComplete, runKey]);

  const message = messages[messageIndex] ?? "正在读懂你…";

  return (
    <div className="absolute inset-x-4 top-[148px] bottom-[126px] flex flex-col items-center justify-center gap-5 rounded-[28px] border border-white/12 bg-[rgba(8,26,18,.88)] px-7 text-center shadow-2xl backdrop-blur-2xl">
      <span className="flex size-14 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)] animate-pulse-glow">
        <Sparkles className="size-7" />
      </span>
      <div className="flex min-h-14 flex-col gap-2">
        <span className="text-[10px] font-semibold tracking-[0.24em] text-[var(--accent)]">AI 正在为你算</span>
        <p className="text-base font-semibold text-white">
          {message.slice(0, typedLength)}
          <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-[var(--accent)] animate-pulse" />
        </p>
      </div>
      <Progress value={Math.min(96, ((messageIndex + 1) / messages.length) * 100)} className="h-1.5 w-full" />
      <p className="text-[11px] text-white/40">结合 Rank、习惯、位置与最近记录</p>
    </div>
  );
}
