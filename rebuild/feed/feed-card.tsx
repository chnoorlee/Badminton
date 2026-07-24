"use client";

/**
 * 单张 feed 卡渲染(钩子入口形态)。体育风黑白红。
 * 颜色用 CSS 变量 + fallback:card-tuner 导出 tokens 后自动套用当前配色。
 * 纯展示 + onOpen 回调;卡间跳转由上层 CardShell 的"相关"条负责。
 */
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRightIcon,
  BookmarkIcon,
  CalendarDaysIcon,
  CheckIcon,
  DumbbellIcon,
  MapPinIcon,
  ScaleIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { CardEntry, CardType } from "./types";

interface CardExperience {
  icon: LucideIcon;
  label: string;
  description: string;
  metricLabel: string;
  detailLabels: [string, string, string];
  detailFallbacks: [string, string, string];
  primaryAction: string;
  secondaryIcon: LucideIcon;
  secondaryAction: string;
  completedAction: string;
  completedHint: string;
}

const CARD_EXPERIENCE: Record<CardType, CardExperience> = {
  shopping: {
    icon: ShoppingBagIcon,
    label: "装备选购",
    description: "先看打法与规格是否合适，再去比较同级装备。",
    metricLabel: "参考价",
    detailLabels: ["打法", "规格", "推荐"],
    detailFallbacks: ["按打法匹配", "查看详细参数", "同级装备可比较"],
    primaryAction: "查看装备详情",
    secondaryIcon: ScaleIcon,
    secondaryAction: "标记待比较",
    completedAction: "已标记待比较",
    completedHint: "本次浏览中可随时回来继续比较",
  },
  tournament: {
    icon: CalendarDaysIcon,
    label: "羽坛赛事",
    description: "赛程、赛季与签表放在一起，决定这场要不要追。",
    metricLabel: "开赛 / 赛季",
    detailLabels: ["赛事", "赛季", "服务"],
    detailFallbacks: ["近期重点赛事", "查看完整赛程", "可看签表对阵"],
    primaryAction: "查看赛程签表",
    secondaryIcon: BookmarkIcon,
    secondaryAction: "标记想看",
    completedAction: "已标记想看",
    completedHint: "本次浏览中已标记这场比赛",
  },
  venue: {
    icon: MapPinIcon,
    label: "附近约球",
    description: "先确认距离、同场水平和空场，再决定今晚去哪打。",
    metricLabel: "场地价格",
    detailLabels: ["距离", "水平", "状态"],
    detailFallbacks: ["附近球馆", "匹配同水平球友", "查看可订时段"],
    primaryAction: "查看空场并预订",
    secondaryIcon: UsersIcon,
    secondaryAction: "加入今晚候选",
    completedAction: "已加入候选",
    completedHint: "本次浏览中已加入今晚约球候选",
  },
  coaching: {
    icon: DumbbellIcon,
    label: "动作教学",
    description: "一次只练一个动作，用拆解和慢放跟完这组训练。",
    metricLabel: "训练步骤",
    detailLabels: ["目标", "拆解", "节奏"],
    detailFallbacks: ["单点训练", "动作分步讲解", "支持慢放跟练"],
    primaryAction: "开始跟练",
    secondaryIcon: BookmarkIcon,
    secondaryAction: "加入本次训练",
    completedAction: "已加入训练",
    completedHint: "本次浏览中已加入训练清单",
  },
};

export function FeedCard({
  card,
  onOpen,
}: {
  card: CardEntry;
  onOpen: () => void;
}) {
  const [completedCards, setCompletedCards] = useState<Record<string, boolean>>({});
  const chips = (card.preview?.chips as string[] | undefined) ?? [];
  const experience = CARD_EXPERIENCE[card.type];
  const CardIcon = experience.icon;
  const SecondaryIcon = experience.secondaryIcon;
  const isCompleted = completedCards[card.id] ?? false;
  const details = experience.detailLabels.map((label, index) => ({
    label,
    value: chips[index] || experience.detailFallbacks[index],
  }));

  return (
    <Card className="relative gap-0">
      <span className="absolute inset-y-0 left-0 w-1 bg-primary" aria-hidden="true" />

      <CardHeader className="pl-5">
        <Badge variant={card.intentTag === "direct" ? "default" : "secondary"}>
          <CardIcon data-icon="inline-start" />
          {experience.label} · {card.intentTag === "direct" ? "为你直达" : "为你推荐"}
        </Badge>
        <CardTitle>{card.hook.title}</CardTitle>
        <CardDescription>{experience.description}</CardDescription>
        <CardAction>
          <Badge variant="outline">{experience.metricLabel}</Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 pl-5">
        {card.hook.metric && (
          <div className="text-3xl font-black tracking-tight text-primary">
            {card.hook.metric}
          </div>
        )}

        <dl className="grid grid-cols-3 gap-2">
          {details.map((detail) => (
            <div key={detail.label} className="flex min-w-0 flex-col gap-1 rounded-lg bg-muted p-2">
              <dt className="text-[10px] text-muted-foreground">{detail.label}</dt>
              <dd className="line-clamp-2 text-xs font-medium leading-snug">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-2 pl-5">
        <Button size="lg" onClick={onOpen}>
          {experience.primaryAction}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
        <Button
          size="lg"
          variant="outline"
          aria-pressed={isCompleted}
          onClick={() =>
            setCompletedCards((current) => ({
              ...current,
              [card.id]: !isCompleted,
            }))
          }
        >
          {isCompleted ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <SecondaryIcon data-icon="inline-start" />
          )}
          {isCompleted ? experience.completedAction : experience.secondaryAction}
        </Button>
        <span className="min-h-4 text-center text-[10px] text-muted-foreground" aria-live="polite">
          {isCompleted ? experience.completedHint : "可稍后继续，不影响当前浏览"}
        </span>
      </CardFooter>
    </Card>
  );
}
