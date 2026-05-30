"use client";

import { useCallback, useRef } from "react";
import { type Court } from "@/lib/courts";
import { courtPoint, type Pt } from "@/lib/map-geo";

const TAP_SLOP = 9;

interface GestureState {
  pointers: Map<number, { x: number; y: number }>;
  pan: { px: number; py: number; tx: number; ty: number } | null;
  pinch: { dist: number; scale: number; world: Pt } | null;
  tap: { id: string | null; px: number; py: number } | null;
}

export function useMapGestures(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  apply: (t: { x: number; y: number; scale: number }) => void,
  tRef: React.MutableRefObject<{ x: number; y: number; scale: number }>,
  MIN_SCALE: number,
  MAX_SCALE: number,
  onSelect: (id: string) => void,
  setAnimating: (v: boolean) => void,
) {
  const gs = useRef<GestureState>({
    pointers: new Map(),
    pan: null,
    pinch: null,
    tap: null,
  });

  const relPoint = useCallback((clientX: number, clientY: number): Pt => {
    const r = viewportRef.current!.getBoundingClientRect();
    return { x: clientX - r.left, y: clientY - r.top };
  }, [viewportRef]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = viewportRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    setAnimating(false);
    gs.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const hit = (e.target as HTMLElement).closest("[data-court-id]");
    gs.current.tap = {
      id: hit?.getAttribute("data-court-id") ?? null,
      px: e.clientX,
      py: e.clientY,
    };

    if (gs.current.pointers.size === 1) {
      gs.current.pan = {
        px: e.clientX,
        py: e.clientY,
        tx: tRef.current.x,
        ty: tRef.current.y,
      };
    } else if (gs.current.pointers.size === 2) {
      const pts = [...gs.current.pointers.values()];
      if (pts.length >= 2) {
        const [a, b] = pts;
        const mid = relPoint((a.x + b.x) / 2, (a.y + b.y) / 2);
        const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        const t = tRef.current;
        gs.current.pinch = {
          dist,
          scale: t.scale,
          world: { x: (mid.x - t.x) / t.scale, y: (mid.y - t.y) / t.scale },
        };
        gs.current.pan = null;
        gs.current.tap = null;
      }
    }
  }, [viewportRef, tRef, setAnimating, relPoint]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!gs.current.pointers.has(e.pointerId)) return;
      gs.current.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (gs.current.pointers.size >= 2 && gs.current.pinch) {
        const pts = [...gs.current.pointers.values()];
        const [a, b] = pts;
        const mid = relPoint((a.x + b.x) / 2, (a.y + b.y) / 2);
        const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE,
          (gs.current.pinch.scale * dist) / gs.current.pinch.dist,
        ));
        apply({
          x: mid.x - gs.current.pinch.world.x * scale,
          y: mid.y - gs.current.pinch.world.y * scale,
          scale,
        });
      } else if (gs.current.pan) {
        const dx = e.clientX - gs.current.pan.px;
        const dy = e.clientY - gs.current.pan.py;
        apply({
          x: gs.current.pan.tx + dx,
          y: gs.current.pan.ty + dy,
          scale: tRef.current.scale,
        });
      }
    },
    [apply, tRef, MIN_SCALE, MAX_SCALE, relPoint],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      gs.current.pointers.delete(e.pointerId);
      const el = viewportRef.current;
      if (el?.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);

      const tap = gs.current.tap;
      if (
        tap?.id &&
        Math.hypot(e.clientX - tap.px, e.clientY - tap.py) < TAP_SLOP
      ) {
        onSelect(tap.id);
      }

      if (gs.current.pointers.size < 2) gs.current.pinch = null;
      if (gs.current.pointers.size === 1) {
        const [only] = [...gs.current.pointers.values()];
        gs.current.pan = {
          px: only.x,
          py: only.y,
          tx: tRef.current.x,
          ty: tRef.current.y,
        };
      }
      if (gs.current.pointers.size === 0) {
        gs.current.pan = null;
        gs.current.tap = null;
      }
    },
    [onSelect, tRef],
  );

  return { relPoint, onPointerDown, onPointerMove, onPointerUp };
}
