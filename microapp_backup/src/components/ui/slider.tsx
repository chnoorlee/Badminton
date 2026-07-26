import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import Taro from "@tarojs/taro"

import { cn } from "@/lib/utils"
import { isH5 } from "@/lib/platform"

function Slider({
  className,
  defaultValue,
  value: valueProp,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  disabled,
  ...props
}: ViewProps & {
  defaultValue?: number[]
  value?: number[]
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number[]) => void
  disabled?: boolean
}) {
  const [internal, setInternal] = React.useState<number[]>(
    valueProp ?? defaultValue ?? [min]
  )
  const controlled = valueProp !== undefined
  const values = controlled ? valueProp : internal
  const idRef = React.useRef(`slider-${Math.random().toString(36).substr(2, 9)}`)
  const rectRef = React.useRef<{ left: number; width: number } | null>(null)
  const dragRef = React.useRef<{ active: boolean } | null>(null)

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const query = Taro.createSelectorQuery()
      query
        .select(`#${idRef.current}`)
        .boundingClientRect((res) => {
          const r = Array.isArray(res) ? res[0] : res
          if (r) rectRef.current = { left: r.left, width: r.width }
        })
        .exec()
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  const getValueFromPosition = React.useCallback((x: number) => {
    const rect = rectRef.current
    if (!rect || rect.width === 0) return values[0] ?? min
    const ratio = Math.max(0, Math.min(1, (x - rect.left) / rect.width))
    const raw = min + ratio * (max - min)
    return Math.round(raw / step) * step
  }, [max, min, step, values])

  const applyEvent = React.useCallback(
    (e: any) => {
      if (disabled) return
      const touch = e?.touches?.[0] || e?.changedTouches?.[0]
      const x =
        typeof touch?.clientX === "number"
          ? touch.clientX
          : typeof touch?.pageX === "number"
            ? touch.pageX
            : typeof e?.clientX === "number"
              ? e.clientX
              : typeof e?.pageX === "number"
                ? e.pageX
                : null
      if (typeof x !== "number") return

      const val = getValueFromPosition(x)
      const next = [Math.max(min, Math.min(max, val))]
      if (!controlled) setInternal(next)
      onValueChange?.(next)
    },
    [controlled, disabled, getValueFromPosition, max, min, onValueChange]
  )

  const handleTouch = (e: any) => {
    if (disabled) return
    applyEvent(e)
  }

  const handleMouseDown = (e: any) => {
    if (disabled) return
    if (!isH5() || typeof document === "undefined") return
    dragRef.current = { active: true }
    e?.preventDefault?.()
    applyEvent(e)

    const onMove = (ev: any) => {
      if (!dragRef.current?.active) return
      ev?.preventDefault?.()
      applyEvent(ev)
    }
    const onUp = () => {
      dragRef.current = null
      document.removeEventListener("mousemove", onMove as any)
      document.removeEventListener("mouseup", onUp as any)
    }

    document.addEventListener("mousemove", onMove as any)
    document.addEventListener("mouseup", onUp as any)
  }

  React.useEffect(() => {
    return () => {
      dragRef.current = null
    }
  }, [])

  const currentValue = values[0] ?? min
  const percent = ((currentValue - min) / (max - min)) * 100

  return (
    <View
      className={cn("w-full", className)}
      data-slot="slider"
      {...props}
    >
      <View
        id={idRef.current}
        className={cn(
          "relative flex w-full touch-none items-center select-none",
          disabled && "opacity-50"
        )}
        data-disabled={disabled || undefined}
        onTouchMove={handleTouch}
        onTouchStart={handleTouch}
        {...(isH5() ? ({ onMouseDown: handleMouseDown } as any) : {})}
      >
        <View
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-muted h-1 w-full"
        >
          <View
            data-slot="slider-range"
            className="bg-primary h-full"
            style={{ width: `${percent}%` }}
          />
        </View>
        <View
          data-slot="slider-thumb"
          className="absolute block size-3 shrink-0 rounded-full border border-ring bg-white ring-ring/50 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 focus-visible:ring-3 focus-visible:outline-hidden active:ring-3 disabled:pointer-events-none disabled:opacity-50"
          style={{ left: `calc(${percent}% - 6px)` }}
        />
      </View>
    </View>
  )
}

export { Slider }
