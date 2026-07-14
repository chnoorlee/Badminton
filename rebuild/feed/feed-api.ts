/**
 * 卡片层 → 服务端 feed-agent 的 API 客户端。
 * 服务端: FastAPI(server/), 默认 http://localhost:8000。
 *
 * 取代早期的 mock-push:decide 由服务端 LLM-agent(Ollama) 决策,
 * agent 里有关键词兜底,所以即使 Ollama 未启动也会返回卡片。
 */
import type { DecideResponse, FeedbackEvent } from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_FEED_API ?? "http://localhost:8077";

/** 用户搜关键词/进入 → 服务端决定推哪些卡 */
export async function decide(
  query: string,
  context: Record<string, unknown> = {},
  userId = "anon",
): Promise<DecideResponse> {
  const res = await fetch(`${API_BASE}/feed/decide`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, context, userId }),
  });
  if (!res.ok) throw new Error(`decide 失败: ${res.status}`);
  return res.json();
}

/** 卡片消费埋点上报(不阻塞 UI,失败静默) */
export function reportFeedback(event: FeedbackEvent): void {
  const body = JSON.stringify({ userId: "anon", ...event });
  // 优先用 sendBeacon(卡片划走/页面关闭时也能送达)
  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    navigator.sendBeacon(
      `${API_BASE}/feed/feedback`,
      new Blob([body], { type: "application/json" }),
    );
    return;
  }
  void fetch(`${API_BASE}/feed/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
