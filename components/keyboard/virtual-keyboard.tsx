"use client";

import { ChevronUp, Delete, Globe, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type KbLang = "cn" | "en";
export type KbShift = "off" | "on" | "lock";
export type KbPage = "letters" | "num" | "sym";

export interface VirtualKeyboardView {
  lang: KbLang;
  shift: KbShift;
  page: KbPage;
  /** 当前拼音组合串(仅中文拼音态有值) */
  buffer: string;
  /** 拼音串按音节连接的展示文本,如 yu'mao'qiu */
  segmented: string;
  candidates: string[];
  /** 回车键文案,如「搜索」「换行」「完成」 */
  returnLabel: string;
}

export interface VirtualKeyboardHandlers {
  onChar: (c: string) => void;
  onSpace: () => void;
  onBackspace: () => void;
  onEnter: () => void;
  onShift: () => void;
  onToggleLang: () => void;
  onSetPage: (p: KbPage) => void;
  onCandidate: (word: string) => void;
  onDismiss: () => void;
}

type Props = VirtualKeyboardView & VirtualKeyboardHandlers;

/* ── 键位布局 ─────────────────────────────────────────── */
const LETTER_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const NUM_ROWS: string[][] = [
  "1234567890".split(""),
  ["-", "/", ":", ";", "(", ")", "¥", "&", "@", '"'],
  [".", ",", "?", "!", "'"],
];
const SYM_ROWS: string[][] = [
  ["[", "]", "{", "}", "#", "%", "^", "*", "+", "="],
  ["_", "\\", "|", "~", "<", ">", "€", "$", "·", "•"],
  [".", ",", "?", "!", "'"],
];

/* ── 单个按键 ─────────────────────────────────────────── */
function Key({
  children,
  onPress,
  variant = "char",
  className,
  flex,
  ariaLabel,
}: {
  children: React.ReactNode;
  onPress: () => void;
  variant?: "char" | "fn" | "accent";
  className?: string;
  flex?: number;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      // 在 pointerdown 触发:既响应迅速,又能配合外层 preventDefault 保住输入框焦点
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      style={flex !== undefined ? { flex } : undefined}
      className={cn(
        "flex h-[42px] min-w-0 select-none items-center justify-center rounded-[6px] text-[18px] font-normal text-white transition-[transform,background] duration-75 active:scale-[0.96]",
        variant === "char" &&
          "bg-white/[0.13] shadow-[0_1px_0_rgba(0,0,0,0.45)] active:bg-white/30",
        variant === "fn" &&
          "bg-white/[0.05] text-[15px] text-white/90 shadow-[0_1px_0_rgba(0,0,0,0.45)] active:bg-white/20",
        variant === "accent" &&
          "bg-[var(--accent)] text-[14px] font-semibold text-[#06241a] shadow-[0_1px_0_rgba(0,0,0,0.35)] active:brightness-95",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function VirtualKeyboard(props: Props) {
  const {
    lang,
    shift,
    page,
    buffer,
    segmented,
    candidates,
    returnLabel,
    onChar,
    onSpace,
    onBackspace,
    onEnter,
    onShift,
    onToggleLang,
    onSetPage,
    onCandidate,
    onDismiss,
  } = props;

  const showCandidateBar = lang === "cn";
  const isLetters = page === "letters";

  return (
    <div
      // 整块键盘吞掉 pointerdown 的默认行为 → 点按键时外部输入框不丢焦点
      onPointerDown={(e) => e.preventDefault()}
      className="select-none border-t border-[var(--line)] bg-[rgba(10,18,14,0.94)] px-1.5 pb-5 pt-1.5 backdrop-blur-[24px]"
      style={{ boxShadow: "0 -12px 32px rgba(0,0,0,0.5)" }}
    >
      {/* ── 候选词条(仅中文态) ── */}
      {showCandidateBar && (
        <div className="mb-1.5 flex h-[40px] items-center gap-2 border-b border-[var(--line)] px-1">
          {buffer ? (
            <>
              <span className="shrink-0 text-[12px] font-medium tracking-wide text-[var(--accent)]">
                {segmented}
              </span>
              <div className="hide-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
                {candidates.length > 0 ? (
                  candidates.map((w, i) => (
                    <button
                      key={w + i}
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        onCandidate(w);
                      }}
                      className={cn(
                        "shrink-0 rounded-md px-2 py-1 text-[16px] text-white active:bg-white/15",
                        i === 0 && "font-semibold",
                      )}
                    >
                      {w}
                    </button>
                  ))
                ) : (
                  <span className="text-[13px] text-[var(--txt-faint)]">
                    无候选 · 回车上屏拼音
                  </span>
                )}
              </div>
            </>
          ) : (
            <>
              <span className="flex-1 truncate text-[12px] text-[var(--txt-faint)]">
                中文 · 拼音
              </span>
              <button
                type="button"
                aria-label="收起键盘"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onDismiss();
                }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/8 text-white/70 active:bg-white/20"
              >
                <ChevronDown size={16} />
              </button>
            </>
          )}
        </div>
      )}

      {/* ── 字母页 ── */}
      {isLetters && (
        <div className="flex flex-col gap-[7px]">
          {/* row 1 */}
          <div className="flex gap-[5px]">
            {LETTER_ROWS[0].split("").map((c) => (
              <Key key={c} flex={1} onPress={() => onChar(c)}>
                {lang === "en" && shift !== "off" ? c.toUpperCase() : c}
              </Key>
            ))}
          </div>
          {/* row 2(两侧留白,实现 iOS 内缩) */}
          <div className="flex gap-[5px] px-[18px]">
            {LETTER_ROWS[1].split("").map((c) => (
              <Key key={c} flex={1} onPress={() => onChar(c)}>
                {lang === "en" && shift !== "off" ? c.toUpperCase() : c}
              </Key>
            ))}
          </div>
          {/* row 3:shift + 7 字母 + 退格 */}
          <div className="flex gap-[5px]">
            <Key
              variant="fn"
              flex={1.5}
              onPress={onShift}
              ariaLabel="切换大小写"
              className={cn(
                shift !== "off" && "bg-white/90 text-[#06241a]",
              )}
            >
              <ChevronUp
                size={20}
                strokeWidth={shift === "lock" ? 3 : 2.2}
                className={cn(shift === "lock" && "drop-shadow")}
              />
            </Key>
            {LETTER_ROWS[2].split("").map((c) => (
              <Key key={c} flex={1} onPress={() => onChar(c)}>
                {lang === "en" && shift !== "off" ? c.toUpperCase() : c}
              </Key>
            ))}
            <Key
              variant="fn"
              flex={1.5}
              onPress={onBackspace}
              ariaLabel="退格"
            >
              <Delete size={20} strokeWidth={2.2} />
            </Key>
          </div>
        </div>
      )}

      {/* ── 数字 / 符号页 ── */}
      {!isLetters && (
        <div className="flex flex-col gap-[7px]">
          {(page === "num" ? NUM_ROWS : SYM_ROWS).map((row, ri) => {
            if (ri < 2) {
              return (
                <div key={ri} className="flex gap-[5px]">
                  {row.map((c, i) => (
                    <Key key={c + i} flex={1} onPress={() => onChar(c)}>
                      {c}
                    </Key>
                  ))}
                </div>
              );
            }
            // row 3:页内切换 + 标点 + 退格
            return (
              <div key={ri} className="flex gap-[5px]">
                <Key
                  variant="fn"
                  flex={1.5}
                  onPress={() => onSetPage(page === "num" ? "sym" : "num")}
                >
                  {page === "num" ? "#+=" : "123"}
                </Key>
                {row.map((c, i) => (
                  <Key key={c + i} flex={1} onPress={() => onChar(c)}>
                    {c}
                  </Key>
                ))}
                <Key
                  variant="fn"
                  flex={1.5}
                  onPress={onBackspace}
                  ariaLabel="退格"
                >
                  <Delete size={20} strokeWidth={2.2} />
                </Key>
              </div>
            );
          })}
        </div>
      )}

      {/* ── 底排:页切换 · 语言 · 空格 · 回车 ── */}
      <div className="mt-[7px] flex gap-[5px]">
        <Key
          variant="fn"
          flex={1.6}
          onPress={() => onSetPage(isLetters ? "num" : "letters")}
        >
          {isLetters ? "123" : "ABC"}
        </Key>
        <Key
          variant="fn"
          flex={1.2}
          onPress={onToggleLang}
          ariaLabel="切换中英文"
          className="gap-1 text-[12px]"
        >
          <Globe size={17} strokeWidth={2.2} />
          {lang === "cn" ? "中" : "EN"}
        </Key>
        <Key variant="char" flex={4} onPress={onSpace} className="text-[14px] text-white/80">
          空格
        </Key>
        <Key variant="accent" flex={1.8} onPress={onEnter}>
          {returnLabel}
        </Key>
      </div>
    </div>
  );
}
