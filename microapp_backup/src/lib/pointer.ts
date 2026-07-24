import { isH5 } from "@/lib/platform"

export type PointerPoint = {
  clientX: number
  clientY: number
}

export function getPointerPoint(e: any): PointerPoint | null {
  const touch = e?.touches?.[0] || e?.changedTouches?.[0]
  const x =
    typeof touch?.x === "number"
      ? touch.x
      : typeof touch?.clientX === "number"
        ? touch.clientX
        : typeof touch?.pageX === "number"
          ? touch.pageX
          : typeof e?.clientX === "number"
            ? e.clientX
            : typeof e?.pageX === "number"
              ? e.pageX
              : null

  const y =
    typeof touch?.y === "number"
      ? touch.y
      : typeof touch?.clientY === "number"
        ? touch.clientY
        : typeof touch?.pageY === "number"
          ? touch.pageY
          : typeof e?.clientY === "number"
            ? e.clientY
            : typeof e?.pageY === "number"
              ? e.pageY
              : null

  if (typeof x !== "number" || typeof y !== "number") return null
  return { clientX: x, clientY: y }
}

export function getMouseDragBindProps(params: {
  enabled?: boolean
  onStart?: (e: any) => void
  onMove: (e: any) => void
  onEnd?: () => void
}) {
  const { enabled, onStart, onMove, onEnd } = params
  if (!enabled || !isH5() || typeof document === "undefined") return {}

  const onMouseDown = (e: any) => {
    e?.preventDefault?.()
    onStart?.(e)

    const handleMove = (ev: any) => {
      ev?.preventDefault?.()
      onMove(ev)
    }
    const handleUp = () => {
      document.removeEventListener("mousemove", handleMove as any)
      document.removeEventListener("mouseup", handleUp as any)
      onEnd?.()
    }

    document.addEventListener("mousemove", handleMove as any)
    document.addEventListener("mouseup", handleUp as any)
    onMove(e)
  }

  // Taro ViewProps 没有 onMouseDown 的类型声明，这里用 any 注入（H5 实际会绑定到 DOM）
  return { onMouseDown } as any
}

