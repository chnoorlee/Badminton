"use client";

/**
 * 无头播放器(headless player)。
 *
 * 只管播放状态与队列逻辑,不含任何 UI:调用方把 videoRef 挂到自己的 <video>,
 * 用返回的状态/动作渲染控件。数据源无关 —— 传入任意 TeachingVideo[] 即可,
 * 等分类好的教学视频接入后直接换数据源,播放器无需改动。
 *
 * 能力:当前项 / 播放中 / 上一条 / 下一条 / 选集 / 播完自动下一条。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { TeachingVideo } from "./api";

export interface HeadlessPlayer {
  videos: TeachingVideo[];
  index: number;
  current: TeachingVideo | null;
  playing: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  select: (i: number) => void;
}

export function useHeadlessPlayer(
  videos: TeachingVideo[],
  opts?: { autoNext?: boolean },
): HeadlessPlayer {
  const autoNext = opts?.autoNext ?? true;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // 数据源变化(换分类/难度)→ 回到第一条
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIndex(0);
  }, [videos]);

  const current = videos[index] ?? null;

  const next = useCallback(
    () => setIndex((i) => (videos.length ? (i + 1) % videos.length : 0)),
    [videos.length],
  );
  const prev = useCallback(
    () => setIndex((i) => (videos.length ? (i - 1 + videos.length) % videos.length : 0)),
    [videos.length],
  );
  const select = useCallback((i: number) => setIndex(i), []);

  const play = useCallback(() => {
    setPlaying(true);
    videoRef.current?.play().catch(() => {});
  }, []);
  const pause = useCallback(() => {
    setPlaying(false);
    videoRef.current?.pause();
  }, []);
  const toggle = useCallback(() => {
    if (playing) pause();
    else play();
  }, [playing, play, pause]);

  // 切到新的一条:若正在播放,自动播新源
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !current) return;
    if (playing) el.play().catch(() => {});
    // 仅在 current 变化时触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  // <video> 原生事件 → 同步状态 + 播完自动下一条
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const onEnded = () => {
      if (autoNext) next();
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    el.addEventListener("ended", onEnded);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    return () => {
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
    };
  }, [autoNext, next]);

  return { videos, index, current, playing, videoRef, play, pause, toggle, next, prev, select };
}
