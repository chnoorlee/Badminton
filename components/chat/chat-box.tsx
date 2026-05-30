"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Sparkles, ArrowUp, ChevronDown } from "lucide-react";
import { useKeyboard } from "@/components/keyboard/keyboard-provider";
import { cn } from "@/lib/utils";

interface Msg {
  id: number;
  role: "user" | "ai";
  text: string;
}
let uid = 1;

/* ── 纯前端 mock 回复:命中关键词给定制答案,否则随机一条通用答案 ── */
const KEYWORD_REPLIES: { match: RegExp; reply: string }[] = [
  {
    match: /场|馆|预订|约/,
    reply:
      "离你 1.2km 的「全民健身中心 3 号场」今晚 19:00 有空场,灯光新、地胶弹,¥60/h。要我帮你占场并喊上常约的搭子吗?",
  },
  {
    match: /拍|装备|线|磅/,
    reply:
      "你偏进攻双打,中杆建议略硬、头重一点。你这支拍的线打了约 28 场该换了,换条高弹耐打线(28–30 磅)杀球会更脆。",
  },
  {
    match: /杀|步法|反手|技术|动作/,
    reply:
      "反手过渡总下网,多半是击球点晚了半拍。记住:引拍放松、拍面提前朝向出球方向,手腕是「收」不是「抡」。要看 30 秒拆解动画吗?",
  },
  {
    match: /赛|比赛|报名/,
    reply:
      "「2026 城市业余羽毛球联赛」正在报名,你的水平约在 C 组,还缺 1 名队友。每周末打,5–7 月。要我帮你报名吗?",
  },
];
const GENERIC_REPLIES = [
  "懂了!按你的打法和最近的状态,我给你排了套今晚的方案,要不要看看?",
  "这个问题问得好~ 结合你上周的数据,我建议先从这一点改起。",
  "已经帮你分析好啦,想先看场地、装备,还是技术复盘?",
];

function pickReply(text: string): string {
  for (const r of KEYWORD_REPLIES) if (r.match.test(text)) return r.reply;
  return GENERIC_REPLIES[Math.floor(Math.random() * GENERIC_REPLIES.length)];
}

/** 随当前卡片切换的引导文案 */
export interface ChatContext {
  /** 常驻药丸里的引导语 */
  hint: string;
  /** 展开后输入框的占位符 */
  placeholder: string;
}

interface ChatBoxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context: ChatContext;
}

export function ChatBox({ open, onOpenChange, context }: ChatBoxProps) {
  const kb = useKeyboard();
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { id: uid++, role: "ai", text: "嗨,我是你的 AI 球友 👋 今晚想打球、看装备,还是复盘技术?" },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const sendRef = useRef<() => void>(() => {});
  const streamTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  /* 实测「手机屏幕」高度,用于药丸→面板的形变定位 */
  const [screenH, setScreenH] = useState(798);
  useLayoutEffect(() => {
    const parent = wrapRef.current?.offsetParent as HTMLElement | null;
    if (parent?.clientHeight) setScreenH(parent.clientHeight);
  }, []);

  const send = useCallback(() => {
    const text = (inputRef.current?.value ?? draft).trim();
    if (!text) return;
    const aiId = uid++;
    setMessages((m) => [
      ...m,
      { id: uid++, role: "user", text },
      { id: aiId, role: "ai", text: "" },
    ]);
    setDraft("");

    // 假流式:打字机逐字揭示
    const full = pickReply(text);
    let i = 0;
    if (streamTimer.current) clearInterval(streamTimer.current);
    streamTimer.current = setInterval(() => {
      i += 1;
      setMessages((m) =>
        m.map((msg) => (msg.id === aiId ? { ...msg, text: full.slice(0, i) } : msg)),
      );
      if (i >= full.length && streamTimer.current) {
        clearInterval(streamTimer.current);
        streamTimer.current = null;
      }
    }, 26);
  }, [draft]);

  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  /* 展开 → 聚焦输入并弹键盘(键盘常驻,不因点面板而收起);收起 → 关键盘 */
  useEffect(() => {
    if (open) {
      const el = inputRef.current;
      if (el) {
        el.focus();
        kb.attach(el, {
          returnLabel: "发送",
          onEnter: () => sendRef.current(),
          dismissOnOutsideTap: false,
        });
      }
    } else {
      kb.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* 新消息时滚到底 */
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    return () => {
      if (streamTimer.current) clearInterval(streamTimer.current);
    };
  }, []);

  const COLLAPSED_H = 50;
  const COLLAPSED_BOTTOM = 92;

  return (
    <div
      ref={wrapRef}
      className="absolute z-[60] overflow-hidden border border-[var(--line)] bg-[rgba(9,20,15,0.93)] shadow-[0_-10px_40px_rgba(0,0,0,0.5)] backdrop-blur-[24px]"
      style={{
        left: open ? 0 : 14,
        right: open ? 0 : 14,
        top: open ? 50 : screenH - COLLAPSED_BOTTOM - COLLAPSED_H,
        bottom: open ? kb.keyboardHeight : COLLAPSED_BOTTOM,
        borderRadius: open ? "22px 22px 0 0" : COLLAPSED_H / 2,
        transition: "all 320ms cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      {/* ── 常驻药丸 ── */}
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className={cn(
          "absolute inset-0 flex items-center gap-2.5 px-4 text-left transition-opacity duration-150",
          open ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
          style={{ background: "linear-gradient(135deg, var(--accent), #1ab882)" }}
        >
          <Sparkles size={15} className="text-[#06241a]" strokeWidth={2.4} />
        </span>
        <span
          key={context.hint}
          className="animate-fade-in-up flex-1 truncate text-[13px] text-[var(--txt-dim)]"
        >
          {context.hint}
        </span>
        <ArrowUp size={16} className="text-[var(--txt-faint)]" />
      </button>

      {/* ── 展开对话面板 ── */}
      <div
        className={cn(
          "flex h-full flex-col transition-opacity duration-200",
          open ? "opacity-100 delay-100" : "pointer-events-none opacity-0",
        )}
      >
        {/* 顶部标题 */}
        <header className="flex shrink-0 items-center gap-2 border-b border-[var(--line)] px-4 py-2.5">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full"
            style={{ background: "linear-gradient(135deg, var(--accent), #1ab882)" }}
          >
            <Sparkles size={14} className="text-[#06241a]" strokeWidth={2.4} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-bold text-[var(--txt)]">AI 球友</div>
            <div className="flex items-center gap-1 text-[10px] text-[var(--txt-faint)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              在线 · 懂你的打法
            </div>
          </div>
          <button
            type="button"
            aria-label="收起"
            onClick={() => onOpenChange(false)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/8 text-white/70 active:bg-white/20"
          >
            <ChevronDown size={17} />
          </button>
        </header>

        {/* 消息列表 */}
        <div
          ref={listRef}
          className="hide-scrollbar min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                "flex",
                m.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              <div
                className={cn(
                  "max-w-[78%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed",
                  m.role === "user"
                    ? "bg-[var(--accent)] text-[#06241a]"
                    : "bg-white/8 text-[var(--txt)]",
                )}
              >
                {m.text || (
                  <span className="inline-flex gap-1 py-1">
                    <i className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />
                    <i className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/40 [animation-delay:150ms]" />
                    <i className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/30 [animation-delay:300ms]" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 输入区(吸附在键盘上方) */}
        <div className="flex shrink-0 items-center gap-2 border-t border-[var(--line)] px-3 py-2.5">
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                send();
              }
            }}
            placeholder={context.placeholder}
            className="min-w-0 flex-1 rounded-full bg-white/8 px-4 py-2 text-[13px] text-[var(--txt)] outline-none placeholder:text-[var(--txt-faint)]"
          />
          <button
            type="button"
            aria-label="发送"
            onClick={send}
            disabled={!draft.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#06241a] transition-opacity disabled:opacity-40"
            style={{ background: "linear-gradient(135deg, var(--accent), #1ab882)" }}
          >
            <ArrowUp size={18} strokeWidth={2.6} />
          </button>
        </div>
      </div>
    </div>
  );
}
