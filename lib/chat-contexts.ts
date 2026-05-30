import type { ChatContext } from "@/components/chat/chat-box";

export const PAGE_COUNT = 4;

/** 与 4 段流顺序一一对应:装备 · 赛事 · 场馆 · 教学 */
export const CHAT_CONTEXTS: ChatContext[] = [
  { hint: "想换装备?问问 AI 球友该买啥", placeholder: "聊聊球拍 / 球线 / 球鞋…" },
  { hint: "想找比赛打?AI 帮你挑赛事", placeholder: "问问报名 / 赛程 / 对手…" },
  { hint: "今晚去哪打?让 AI 帮你找场馆", placeholder: "问问订场 / 距离 / 价格…" },
  { hint: "技术卡壳?让 AI 球友拆解动作", placeholder: "问问杀球 / 步法 / 反手…" },
];
