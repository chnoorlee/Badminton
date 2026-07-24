import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRightIcon,
  BarChart3Icon,
  CalendarCheck2Icon,
  CalendarDaysIcon,
  ListTreeIcon,
  MapPinIcon,
  SearchIcon,
  ShoppingBagIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TrophyIcon,
  ZapIcon,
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

interface ModuleFeature {
  icon: LucideIcon;
  label: string;
  description: string;
}

interface ConsumerModule {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  badge: string;
  cta: string;
  features: [ModuleFeature, ModuleFeature];
}

const MODULES: ConsumerModule[] = [
  {
    href: "/user",
    icon: SparklesIcon,
    title: "懂你卡片",
    description: "不必先想清楚去哪一页，直接说出此刻的羽球需求。",
    badge: "AI 推荐",
    cta: "说出我的需求",
    features: [
      { icon: SearchIcon, label: "一句话找卡", description: "搜买拍、练球、订场或看赛" },
      { icon: ZapIcon, label: "智能直达", description: "自动匹配最合适的功能入口" },
    ],
  },
  {
    href: "/booking",
    icon: MapPinIcon,
    title: "今晚定场",
    description: "从“想打球”直接走到有场可打，减少反复问价和确认。",
    badge: "附近空场",
    cta: "查今晚空场",
    features: [
      { icon: MapPinIcon, label: "查可订场地", description: "按球馆、日期和时段筛选" },
      { icon: CalendarCheck2Icon, label: "管理预订", description: "查看、确认或取消我的场次" },
    ],
  },
  {
    href: "/rank",
    icon: TrophyIcon,
    title: "实力天梯",
    description: "既看自己的每一次进步，也能追踪职业选手排名。",
    badge: "双轨排名",
    cta: "查看我的位置",
    features: [
      { icon: BarChart3Icon, label: "业余 Elo", description: "对局结束后自动更新积分" },
      { icon: TrophyIcon, label: "职业 BWF", description: "查看五个项目的世界排名" },
    ],
  },
  {
    href: "/shop",
    icon: ShoppingBagIcon,
    title: "装备选购",
    description: "先按打法和预算缩小范围，再比较品牌与规格。",
    badge: "选对再买",
    cta: "开始选装备",
    features: [
      { icon: SlidersHorizontalIcon, label: "按打法筛选", description: "进攻、防守和双打各有推荐" },
      { icon: ShoppingBagIcon, label: "品牌对比", description: "四大品牌、八类装备集中查看" },
    ],
  },
  {
    href: "/tournament",
    icon: CalendarDaysIcon,
    title: "羽坛赛事",
    description: "从想看哪场比赛，到找到赛程、签表和具体对阵。",
    badge: "赛程签表",
    cta: "查看近期赛事",
    features: [
      { icon: CalendarDaysIcon, label: "找比赛", description: "按系列和年份定位赛事" },
      { icon: ListTreeIcon, label: "看完整签表", description: "逐轮查看晋级路线与对阵" },
    ],
  },
];

/** C 端小程序首页：按用户任务聚合消费者入口。 */
export default function Portal() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-5 py-10 sm:px-8 sm:py-14">
        <header className="flex max-w-2xl flex-col gap-3">
          <Badge variant="secondary">
            <SparklesIcon data-icon="inline-start" />
            羽球 AI 助手
          </Badge>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">今天想怎么打？</h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              每张卡只解决一类任务。选中你现在要做的事，直接开始。
            </p>
          </div>
        </header>

        <section aria-label="羽球功能入口" className="grid gap-4 md:grid-cols-2">
          {MODULES.map((module) => {
            const ModuleIcon = module.icon;

            return (
              <Card key={module.href} className="h-full">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-secondary">
                    <ModuleIcon className="size-5" aria-hidden="true" />
                  </div>
                  <CardTitle>{module.title}</CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                  <CardAction>
                    <Badge variant="outline">{module.badge}</Badge>
                  </CardAction>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-2">
                  {module.features.map((feature) => {
                    const FeatureIcon = feature.icon;

                    return (
                      <div
                        key={feature.label}
                        className="grid grid-cols-[auto_1fr] items-start gap-3 rounded-lg bg-muted p-3"
                      >
                        <FeatureIcon className="mt-0.5 size-4 text-primary" aria-hidden="true" />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="font-medium">{feature.label}</span>
                          <span className="text-xs text-muted-foreground">{feature.description}</span>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>

                <CardFooter>
                  <Button
                    className="w-full"
                    size="lg"
                    render={<Link href={module.href} />}
                    nativeButton={false}
                  >
                    {module.cta}
                    <ArrowRightIcon data-icon="inline-end" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </section>

        <p className="text-center text-xs text-muted-foreground">
          场馆经营与裁判计分属于独立场馆端，不混入球友的日常入口。
        </p>
      </div>
    </main>
  );
}
