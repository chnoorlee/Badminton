"use client";

/**
 * 卡片层顶层。分布式卡片管理:
 * - 拉服务端 /feed/decide 得到一批卡(agent 按关键词决策,含兜底)
 * - 全互通:feed 内任意卡互跳 + 历史返回
 * - 埋点:进入卡记时,离开时上报 dwell/consumption(观看时长%)
 * - 搜索框:输入关键词重新 decide(模拟抖音搜索→推卡)
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, RotateCcwIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { decide, reportFeedback } from "./feed-api";
import type { CardEntry } from "./types";
import { FeedCard } from "./feed-card";
import { resolveMiniTarget } from "./nav";

const TAG: Record<string, string> = {
  shopping: "选购",
  tournament: "赛事",
  venue: "约球",
  coaching: "教学",
};

export function CardShell() {
  const [feed, setFeed] = useState<CardEntry[]>([]);
  const [idx, setIdx] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");
  const enterAt = useRef(0);
  const router = useRouter();

  const active = feed[idx];

  const runDecide = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await decide(q);
      setFeed(res.cards);
      setIdx(0);
      setHistory([]);
      setNote(`${res.mode === "direct" ? "直达" : "推荐"} · ${res.reason}`);
    } catch (e) {
      setNote(`服务端未连通(先启动 server): ${(e as Error).message}`);
      setFeed([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 冷启动拉一批(挂载即取,标准 fetch-on-mount)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void runDecide("");
  }, [runDecide]);

  // 曝光 + 停留埋点:进入某卡记时,切走时上报观看时长%
  useEffect(() => {
    if (!active) return;
    enterAt.current = performance.now();
    reportFeedback({ cardId: active.id, cardType: active.type, action: "impression" });
    const card = active;
    return () => {
      const dwellMs = Math.round(performance.now() - enterAt.current);
      reportFeedback({
        cardId: card.id,
        cardType: card.type,
        action: dwellMs < 1500 ? "fast_skip" : "ignore",
        dwellMs,
        consumption: Math.min(dwellMs / card.expectedDwellMs, 1),
      });
    };
  }, [active]);

  const jumpTo = (target: number) => {
    if (active) reportFeedback({ cardId: active.id, cardType: active.type, action: "jump" });
    setHistory((h) => [...h, idx]);
    setIdx(target);
  };

  const back = () =>
    setHistory((h) => {
      if (!h.length) return h;
      setIdx(h[h.length - 1]);
      return h.slice(0, -1);
    });

  const openMini = () => {
    if (!active) return;
    reportFeedback({ cardId: active.id, cardType: active.type, action: "open_miniapp" });
    const t = resolveMiniTarget(active);
    if (t.kind === "schema") {
      // 真机抖音:小程序内跳转到对应模块页(预留,path 以服务端 deeplink 为准)
      (window as unknown as { tt: { miniProgram: { navigateTo: (o: { url: string }) => void } } })
        .tt.miniProgram.navigateTo({ url: t.target });
    } else {
      // web 模拟:真的路由到对应模块(选购/赛事/定场/…)
      router.push(t.target);
    }
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4" data-theme="dark">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runDecide(query);
        }}
        className="flex gap-2"
      >
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜:买进攻拍 / 练杀球 / 今晚订场 / 看赛事"
          aria-label="搜索羽球需求"
          className="flex-1"
        />
        <Button type="submit" disabled={loading}>
          <SearchIcon data-icon="inline-start" />
          搜
        </Button>
      </form>

      {loading ? (
        <Card className="flex-1">
          <CardHeader>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-7 w-4/5" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent className="grid grid-cols-3 gap-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </CardContent>
        </Card>
      ) : active ? (
        <FeedCard card={active} onOpen={openMini} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>暂时没有合适的卡片</CardTitle>
            <CardDescription>可以换个说法，或让 AI 重新推荐一张。</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" onClick={() => void runDecide("")}>
              <RotateCcwIcon data-icon="inline-start" />
              重新推荐
            </Button>
          </CardContent>
        </Card>
      )}

      {history.length > 0 && (
        <Button onClick={back} variant="ghost" size="xs" className="self-start">
          <ArrowLeftIcon data-icon="inline-start" />
          返回上一张
        </Button>
      )}

      {feed.length > 1 && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] uppercase tracking-wide text-white/40">
            相关卡片 · 全互通
          </div>
          <div className="flex flex-wrap gap-2">
            {feed.map((c, i) =>
              i === idx ? null : (
                <Button
                  key={c.id}
                  onClick={() => jumpTo(i)}
                  variant="outline"
                  size="xs"
                >
                  {TAG[c.type] ?? c.type} · {c.hook.title}
                </Button>
              ),
            )}
          </div>
        </div>
      )}

      {note && <div className="text-[11px] text-white/40">{note}</div>}
    </div>
  );
}
