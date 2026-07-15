"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AI_PROFILE_QUESTIONS } from "@/lib/mock-data";
import { readProfile, saveProfile } from "@/lib/local-memory";

interface OnboardingDialogProps {
  enabled: boolean;
}

export function OnboardingDialog({ enabled }: OnboardingDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (!enabled || readProfile()) return;
    const timer = window.setTimeout(() => setOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [enabled]);

  const question = AI_PROFILE_QUESTIONS[step];

  const answer = (value: string) => {
    const next = [...answers, value];
    setAnswers(next);
    if (step < AI_PROFILE_QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }
    const generated = `了解！你是个喜欢${next[0]}打球的${next[1]}型选手，我会替你留意合适球局。`;
    saveProfile({ time: next[0], style: next[1], summary: generated });
    setSummary(generated);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent showCloseButton={false} className="max-w-[340px] border-white/12 bg-[#10281d] text-white">
        <DialogHeader>
          <Badge variant="secondary" className="w-fit bg-[var(--accent)]/12 text-[var(--accent)]">
            <Sparkles /> AI 认识你
          </Badge>
          <DialogTitle className="pt-2 text-xl">
            {summary ? "记住你了" : question?.question}
          </DialogTitle>
          <DialogDescription className="text-white/50">
            {summary ? "不用填档案，下次刷到会直接按这个偏好为你算。" : "两个轻问题，不用注册，也不用填表。"}
          </DialogDescription>
        </DialogHeader>

        {summary ? (
          <p className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/8 p-4 text-sm leading-relaxed text-white/82">
            {summary}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {question?.options.map((option) => (
              <Button
                key={option}
                variant="outline"
                size="lg"
                onClick={() => answer(option)}
                className="justify-start border-white/12 bg-white/5 text-white hover:bg-white/10"
              >
                {option}
              </Button>
            ))}
          </div>
        )}

        <DialogFooter className="border-white/10 bg-black/10">
          {summary ? (
            <Button onClick={() => setOpen(false)} className="w-full bg-[var(--accent)] text-[#06241a]">
              看看 AI 为我算了什么
            </Button>
          ) : (
            <button type="button" onClick={() => setOpen(false)} className="mx-auto text-xs text-white/35">
              先看看，稍后再认识
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

