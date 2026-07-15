"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { SceneCardData } from "@/lib/mock-data";

interface InsightCardProps {
  data: SceneCardData;
  joined: boolean;
  variation: number;
  lastVisitLabel: string;
  onExpand: () => void;
  onJoin: () => void;
}

export function InsightCard({
  data,
  joined,
  variation,
  lastVisitLabel,
  onExpand,
  onJoin,
}: InsightCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const joinable = data.id === "after-work" || data.id === "rainy";
  const dynamicMetric =
    data.id === "after-work"
      ? `${92 + variation}%`
      : data.id === "post-game"
        ? `+${18 + variation}%`
        : data.id === "rainy"
          ? `${2 + variation} 个`
          : data.id === "equipment"
            ? `${28 + variation} 场`
            : data.metric;
  const dynamicMetricLabel =
    data.id === "tournament"
      ? `AI 预估 · 晋级概率 ${68 + variation * 2}%`
      : data.metricLabel;

  return (
    <>
      <Card className="absolute inset-x-3 top-[138px] bottom-[126px] gap-0 rounded-[28px] border border-white/14 bg-[rgba(10,39,27,.82)] py-0 text-white shadow-[0_18px_70px_rgba(0,0,0,.48)] ring-0 backdrop-blur-2xl animate-card-reveal">
        <CardHeader className="gap-1 px-5 pb-3 pt-4">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="secondary" className="border-white/10 bg-white/10 text-[10px] text-white/75">
              <Sparkles /> 懂你卡片 · {data.simulatedTime}
            </Badge>
            <span className="text-[9px] text-white/40">{data.update}</span>
          </div>
          <CardTitle className="pt-2 text-[26px] font-black leading-none tracking-tight text-white">
            {data.title}
          </CardTitle>
          <CardDescription className="text-[13px] font-medium text-white/72">
            {data.hook}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-5 pb-3">
          <button type="button" onClick={onExpand} className="group flex items-end justify-between gap-3 text-left">
            <div>
              <p className="text-[38px] font-black leading-none tracking-[-0.06em] text-[var(--accent)]">
                {dynamicMetric}
              </p>
              <p className="mt-1.5 text-[11px] text-white/55">{dynamicMetricLabel}</p>
            </div>
            <span className="mb-1 flex items-center gap-1 text-[10px] text-white/55 transition-transform group-hover:translate-x-1">
              查看更多 <ChevronRight className="size-3" />
            </span>
          </button>

          <div className="rounded-2xl border border-white/10 bg-black/18 px-3 py-2.5">
            <Badge variant="outline" className="border-[var(--accent)]/25 bg-[var(--accent)]/8 text-[9px] text-[var(--accent)]">
              {data.reason}
            </Badge>
            <p className="mt-2 text-[11px] leading-relaxed text-white/76">{data.evidence}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <Avatar size="lg">
              <AvatarFallback style={{ background: data.player.gradient }} className="font-bold text-white">
                {data.player.initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-semibold">{data.player.name}</span>
                <Badge variant="secondary" className="h-4 bg-white/8 px-1.5 text-[8px] text-white/55">AI 分析 · 打法互补</Badge>
              </div>
              <p className="mt-0.5 truncate text-[10px] text-white/48">{data.player.description}</p>
            </div>
          </div>

          <Separator className="bg-white/10" />

          <div className="grid grid-cols-2 gap-2 text-[9.5px] text-white/52">
            <p className="flex items-center gap-1.5"><Clock3 className="size-3 text-[var(--accent)]" />本周打球 2 次</p>
            <p className="flex items-center gap-1.5"><Users className="size-3 text-[var(--accent)]" />本月 Rank +32</p>
            <p className="col-span-2 flex items-center gap-1.5"><MapPin className="size-3 text-[var(--accent)]" />{data.social}</p>
          </div>

          <p className="rounded-xl bg-white/6 px-3 py-2 text-[10px] leading-relaxed text-white/65">
            「{data.memory}」
          </p>
        </CardContent>

        <CardFooter className="flex-col gap-1.5 border-white/10 bg-black/12 px-4 py-3">
          <Button
            size="lg"
            disabled={joinable && joined}
            onClick={() => (joinable ? setConfirmOpen(true) : onExpand())}
            className="w-full rounded-full bg-[var(--accent)] font-bold text-[#06241a] hover:bg-[var(--accent)]/85"
          >
            {joinable && joined ? <Check data-icon="inline-start" /> : null}
            {joinable && joined ? "已加入，等待搭子确认" : data.primaryLabel}
            {!joinable || !joined ? <ArrowRight data-icon="inline-end" /> : null}
          </Button>
          <button type="button" onClick={onExpand} className="text-[9px] text-white/38">
            {lastVisitLabel} · 展开 4 张深度卡片 ›
          </button>
        </CardFooter>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-[340px] border-white/12 bg-[#10281d] text-white">
          <DialogHeader>
            <DialogTitle>就加入这一局？</DialogTitle>
            <DialogDescription className="text-white/55">
              你的 Rank 和打法都很合适。确认后会先为你保留位置，等待搭子点头。
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl bg-white/6 p-3 text-xs text-white/70">
            {data.hook}<br />{data.player.name} · {data.player.description}
          </div>
          <DialogFooter className="border-white/10 bg-black/10">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} className="text-white/65">再想想</Button>
            <Button
              onClick={() => {
                onJoin();
                setConfirmOpen(false);
              }}
              className="bg-[var(--accent)] text-[#06241a]"
            >
              确认加入 <Check data-icon="inline-end" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
