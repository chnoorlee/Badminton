"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  VirtualKeyboard,
  type KbLang,
  type KbPage,
  type KbShift,
} from "./virtual-keyboard";
import { getCandidates, displayPinyin } from "@/lib/pinyin-ime";

/* ── 对外 API ─────────────────────────────────────────── */

/** 一次「弹键盘」绑定的行为回调,由 trigger 方提供。 */
export interface KeyboardHandlers {
  /** 有文字上屏时调用(英文/数字/符号直接给字符;中文给已选定的词) */
  onText: (text: string) => void;
  /** 退格(组合区为空时) */
  onBackspace: () => void;
  /** 回车 / 确认 */
  onEnter?: () => void;
  /** 回车键文案,默认「换行」 */
  returnLabel?: string;
  /** 点击键盘与输入框之外是否自动收起,默认 true。聊天态需键盘常驻可设 false */
  dismissOnOutsideTap?: boolean;
}

export interface KeyboardController {
  /** 用一组回调弹出键盘(完全自定义写入行为) */
  open: (handlers: KeyboardHandlers) => void;
  /** 便捷:直接挂到某个 input/textarea,自动按光标插入/删除 */
  attach: (
    el: HTMLInputElement | HTMLTextAreaElement,
    opts?: {
      returnLabel?: string;
      onEnter?: () => void;
      dismissOnOutsideTap?: boolean;
    },
  ) => void;
  /** 收起键盘 */
  close: () => void;
  isOpen: boolean;
  /** 键盘展开时的实测高度(px),收起时为 0。用于把内容/输入区吸附到键盘上方 */
  keyboardHeight: number;
}

const KeyboardContext = createContext<KeyboardController | null>(null);

/** 在任意子组件里取用键盘控制器。 */
export function useKeyboard(): KeyboardController {
  const ctx = useContext(KeyboardContext);
  if (!ctx) {
    throw new Error("useKeyboard 必须在 <KeyboardProvider> 内使用");
  }
  return ctx;
}

/* ── input/textarea 写入工具(兼容 React 受控组件) ─────────── */

function setNativeValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string,
) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

function insertAtCaret(
  el: HTMLInputElement | HTMLTextAreaElement,
  text: string,
) {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const next = el.value.slice(0, start) + text + el.value.slice(end);
  setNativeValue(el, next);
  const caret = start + text.length;
  el.setSelectionRange?.(caret, caret);
}

function backspaceAtCaret(el: HTMLInputElement | HTMLTextAreaElement) {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  if (start !== end) {
    const next = el.value.slice(0, start) + el.value.slice(end);
    setNativeValue(el, next);
    el.setSelectionRange?.(start, start);
  } else if (start > 0) {
    const next = el.value.slice(0, start - 1) + el.value.slice(start);
    setNativeValue(el, next);
    el.setSelectionRange?.(start - 1, start - 1);
  }
}

/* ── Provider ─────────────────────────────────────────── */

export function KeyboardProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [lang, setLang] = useState<KbLang>("cn");
  const [shift, setShift] = useState<KbShift>("off");
  const [page, setPage] = useState<KbPage>("letters");
  const [buffer, setBuffer] = useState("");
  const [returnLabel, setReturnLabel] = useState("换行");
  const [kbHeight, setKbHeight] = useState(0);

  const handlersRef = useRef<KeyboardHandlers | null>(null);
  const attachedElRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(
    null,
  );
  const dismissOnOutsideRef = useRef(true);
  const lastShiftTapRef = useRef(0);
  const kbRef = useRef<HTMLDivElement>(null);

  const candidates = useMemo(
    () => (buffer ? getCandidates(buffer) : []),
    [buffer],
  );

  const resetComposing = useCallback(() => {
    setBuffer("");
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    resetComposing();
    handlersRef.current = null;
    attachedElRef.current = null;
  }, [resetComposing]);

  const open = useCallback(
    (handlers: KeyboardHandlers) => {
      handlersRef.current = handlers;
      attachedElRef.current = null;
      dismissOnOutsideRef.current = handlers.dismissOnOutsideTap ?? true;
      setReturnLabel(handlers.returnLabel ?? "换行");
      resetComposing();
      setIsOpen(true);
    },
    [resetComposing],
  );

  const attach = useCallback<KeyboardController["attach"]>(
    (el, opts) => {
      attachedElRef.current = el;
      dismissOnOutsideRef.current = opts?.dismissOnOutsideTap ?? true;
      handlersRef.current = {
        onText: (t) => insertAtCaret(el, t),
        onBackspace: () => backspaceAtCaret(el),
        onEnter: opts?.onEnter,
        returnLabel: opts?.returnLabel,
      };
      setReturnLabel(opts?.returnLabel ?? "换行");
      resetComposing();
      setIsOpen(true);
    },
    [resetComposing],
  );

  /* —— 点击键盘与输入框之外的区域 → 自动收起(可关闭) —— */
  useEffect(() => {
    if (!isOpen || !dismissOnOutsideRef.current) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (kbRef.current?.contains(target)) return;
      const el = attachedElRef.current;
      if (el && (el === target || el.contains(target))) return;
      close();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [isOpen, close]);

  /* —— 实测键盘高度,供消费方把内容吸附到键盘上方 —— */
  useEffect(() => {
    const el = kbRef.current;
    if (!el) return;
    const measure = () => setKbHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ── 键位行为 ── */
  const emitText = useCallback((t: string) => {
    handlersRef.current?.onText(t);
  }, []);

  const applyShift = useCallback(
    (c: string) => (shift !== "off" ? c.toUpperCase() : c),
    [shift],
  );

  const afterCharShiftReset = useCallback(() => {
    if (shift === "on") setShift("off");
  }, [shift]);

  const onChar = useCallback(
    (c: string) => {
      // 中文拼音态:字母进组合区,不直接上屏
      if (lang === "cn" && page === "letters" && /^[a-z]$/.test(c)) {
        setBuffer((b) => b + c);
        return;
      }
      emitText(applyShift(c));
      afterCharShiftReset();
    },
    [lang, page, emitText, applyShift, afterCharShiftReset],
  );

  const onSpace = useCallback(() => {
    if (buffer) {
      emitText(candidates[0] ?? buffer);
      resetComposing();
    } else {
      emitText(" ");
    }
  }, [buffer, candidates, emitText, resetComposing]);

  const onBackspace = useCallback(() => {
    if (buffer) {
      setBuffer((b) => b.slice(0, -1));
    } else {
      handlersRef.current?.onBackspace();
    }
  }, [buffer]);

  const onEnter = useCallback(() => {
    if (buffer) {
      // 组合区有内容:上屏首选词(无候选则上屏原始拼音),不触发确认
      emitText(candidates[0] ?? buffer);
      resetComposing();
      return;
    }
    handlersRef.current?.onEnter?.();
  }, [buffer, candidates, emitText, resetComposing]);

  const onShift = useCallback(() => {
    const now = Date.now();
    setShift((s) => {
      if (now - lastShiftTapRef.current < 300) return "lock";
      return s === "off" ? "on" : "off";
    });
    lastShiftTapRef.current = now;
  }, []);

  const onToggleLang = useCallback(() => {
    setLang((l) => (l === "cn" ? "en" : "cn"));
    resetComposing();
  }, [resetComposing]);

  const onSetPage = useCallback(
    (p: KbPage) => {
      setPage(p);
      setShift("off");
      if (p !== "letters") resetComposing();
    },
    [resetComposing],
  );

  const onCandidate = useCallback(
    (word: string) => {
      emitText(word);
      resetComposing();
    },
    [emitText, resetComposing],
  );

  const controller = useMemo<KeyboardController>(
    () => ({
      open,
      attach,
      close,
      isOpen,
      keyboardHeight: isOpen ? kbHeight : 0,
    }),
    [open, attach, close, isOpen, kbHeight],
  );

  return (
    <KeyboardContext.Provider value={controller}>
      {children}

      {/* 键盘层:绝对定位贴在「手机屏幕」底缘,滑入/滑出 */}
      <div
        ref={kbRef}
        className="absolute inset-x-0 bottom-0 z-[70] transition-transform duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{
          transform: isOpen ? "translateY(0)" : "translateY(110%)",
          pointerEvents: isOpen ? "auto" : "none",
        }}
      >
        <VirtualKeyboard
          lang={lang}
          shift={shift}
          page={page}
          buffer={buffer}
          segmented={displayPinyin(buffer)}
          candidates={candidates}
          returnLabel={returnLabel}
          onChar={onChar}
          onSpace={onSpace}
          onBackspace={onBackspace}
          onEnter={onEnter}
          onShift={onShift}
          onToggleLang={onToggleLang}
          onSetPage={onSetPage}
          onCandidate={onCandidate}
          onDismiss={close}
        />
      </div>
    </KeyboardContext.Provider>
  );
}
