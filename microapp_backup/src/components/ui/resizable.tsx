import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import Taro, { ENV_TYPE } from "@tarojs/taro"
import { cn } from "@/lib/utils"
import { isH5 } from "@/lib/platform"

type Direction = "horizontal" | "vertical"

type ResizablePanelGroupProps = ViewProps & {
  direction?: Direction
  orientation?: Direction
}

type ResizablePanelProps = ViewProps & {
  defaultSize?: number | string
  __size?: number
  __direction?: Direction
}

type ResizableHandleProps = ViewProps & {
  withHandle?: boolean
  __direction?: Direction
}

function getPoint(e: any) {
  const touch = e?.touches?.[0] || e?.changedTouches?.[0]
  return touch || e
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function parseDefaultSize(size?: number | string) {
  if (typeof size === "number" && Number.isFinite(size)) return size
  if (typeof size !== "string") return null

  const normalized = size.trim()
  if (!normalized) return null

  const numeric = normalized.endsWith("%")
    ? Number.parseFloat(normalized.slice(0, -1))
    : Number.parseFloat(normalized)

  return Number.isFinite(numeric) ? numeric : null
}

const ResizablePanelGroup = ({
  className,
  children,
  orientation,
  ...props
}: ResizablePanelGroupProps) => {
  const resolvedDirection = orientation ?? "horizontal"
  const idRef = React.useRef(`resizable-${Math.random().toString(36).slice(2, 11)}`)
  const groupRef = React.useRef<any>(null)
  const sizesRef = React.useRef<number[] | null>(null)
  const [sizes, setSizes] = React.useState<number[] | null>(null)
  const rectSizeRef = React.useRef<{ width: number; height: number } | null>(null)
  const dragRef = React.useRef<{
    axis: "x" | "y"
    input: "mouse" | "touch"
    leftIndex: number
    startPos: number
    startSizes: number[]
    containerSize: number
  } | null>(null)

  React.useEffect(() => {
    sizesRef.current = sizes
  }, [sizes])

  const isPanelElement = React.useCallback((child: any) => {
    return child?.type?.displayName === "ResizablePanel"
  }, [])

  const isHandleElement = React.useCallback((child: any) => {
    return child?.type?.displayName === "ResizableHandle"
  }, [])

  const panels = React.useMemo(() => {
    const nextPanels: React.ReactElement[] = []
    React.Children.forEach(children as any, (child) => {
      if (!React.isValidElement(child)) return
      if (isPanelElement(child)) nextPanels.push(child as any)
    })
    return nextPanels
  }, [children, isPanelElement])

  const measure = React.useCallback(() => {
    const element = groupRef.current

    if (isH5() && typeof element?.getBoundingClientRect === "function") {
      const rect = element.getBoundingClientRect()
      if (typeof rect?.width === "number" && typeof rect?.height === "number") {
        rectSizeRef.current = { width: rect.width, height: rect.height }
        return Promise.resolve(rectSizeRef.current)
      }
    }

    return new Promise<{ width: number; height: number } | null>((resolve) => {
      const query = Taro.createSelectorQuery()
      query
        .select(`#${idRef.current}`)
        .boundingClientRect((res) => {
          const rect = Array.isArray(res) ? res[0] : res
          if (typeof rect?.width === "number" && typeof rect?.height === "number") {
            rectSizeRef.current = { width: rect.width, height: rect.height }
            resolve(rectSizeRef.current)
            return
          }
          resolve(null)
        })
        .exec()
    })
  }, [])

  React.useEffect(() => {
    const defaults = panels.map((panel) => {
      const size = (panel.props as ResizablePanelProps)?.defaultSize
      return parseDefaultSize(size)
    })
    const hasAnyDefault = defaults.some((value) => value != null)
    const nextSizes = hasAnyDefault
      ? defaults.map((value) => (value == null ? 0 : value))
      : panels.map(() => 100 / Math.max(1, panels.length))
    const total = nextSizes.reduce((sum, value) => sum + value, 0) || 1
    const normalized = nextSizes.map((value) => (value / total) * 100)

    setSizes((prev) => {
      if (prev && prev.length === normalized.length) return prev
      return normalized
    })
  }, [panels])

  React.useEffect(() => {
    void measure()
    if (!isH5() || typeof window === "undefined") return
    const onResize = () => void measure()
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [measure])

  const applyMove = React.useCallback((e: any) => {
    const drag = dragRef.current
    const currentSizes = sizesRef.current
    if (!drag || !currentSizes) return

    const point = getPoint(e)
    const position = drag.axis === "x" ? point?.pageX : point?.pageY
    if (typeof position !== "number" || !drag.containerSize) return

    const deltaPercent = ((position - drag.startPos) / drag.containerSize) * 100
    const left = drag.leftIndex
    const right = left + 1
    const total = drag.startSizes[left] + drag.startSizes[right]
    const minSize = 10
    const nextLeft = clamp(drag.startSizes[left] + deltaPercent, minSize, total - minSize)
    const nextSizes = drag.startSizes.slice()

    nextSizes[left] = nextLeft
    nextSizes[right] = total - nextLeft
    setSizes(nextSizes)
  }, [])

  const endDrag = React.useCallback(() => {
    dragRef.current = null
    if (!isH5() || typeof document === "undefined") return

    document.removeEventListener("mousemove", onDocumentMouseMove as any)
    document.removeEventListener("mouseup", onDocumentMouseUp as any)
    document.removeEventListener("touchmove", onDocumentTouchMove as any)
    document.removeEventListener("touchend", onDocumentTouchEnd as any)
    document.removeEventListener("touchcancel", onDocumentTouchEnd as any)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onDocumentMouseMove = React.useCallback((e: any) => applyMove(e), [applyMove])
  const onDocumentMouseUp = React.useCallback(() => endDrag(), [endDrag])
  const onDocumentTouchMove = React.useCallback(
    (e: any) => {
      const drag = dragRef.current
      if (!drag || drag.input !== "touch") return
      e?.preventDefault?.()
      applyMove(e)
    },
    [applyMove]
  )
  const onDocumentTouchEnd = React.useCallback(() => endDrag(), [endDrag])

  React.useEffect(() => {
    return () => endDrag()
  }, [endDrag])

  const startDrag = React.useCallback(
    async (leftIndex: number, e: any) => {
      const currentSizes = sizesRef.current
      if (!currentSizes || leftIndex < 0 || leftIndex >= currentSizes.length - 1) return

      const axis = resolvedDirection === "horizontal" ? "x" : "y"
      const point = getPoint(e)
      const position = axis === "x" ? point?.pageX : point?.pageY
      if (typeof position !== "number") return

      const input: "mouse" | "touch" = e?.touches?.length ? "touch" : "mouse"
      const rect = rectSizeRef.current || (await measure())
      const containerSize = axis === "x" ? rect?.width : rect?.height
      if (!containerSize) return

      dragRef.current = {
        axis,
        input,
        leftIndex,
        startPos: position,
        startSizes: currentSizes.slice(),
        containerSize,
      }
      e?.preventDefault?.()

      if (isH5() && typeof document !== "undefined") {
        if (input === "mouse") {
          document.addEventListener("mousemove", onDocumentMouseMove as any)
          document.addEventListener("mouseup", onDocumentMouseUp as any)
        } else {
          document.addEventListener("touchmove", onDocumentTouchMove as any, { passive: false } as any)
          document.addEventListener("touchend", onDocumentTouchEnd as any)
          document.addEventListener("touchcancel", onDocumentTouchEnd as any)
        }
      }
    },
    [
      measure,
      onDocumentMouseMove,
      onDocumentMouseUp,
      onDocumentTouchEnd,
      onDocumentTouchMove,
      resolvedDirection,
    ]
  )

  const onGroupTouchMove = React.useCallback(
    (e: any) => {
      const drag = dragRef.current
      if (!drag || drag.input !== "touch") return
      e?.preventDefault?.()
      applyMove(e)
    },
    [applyMove]
  )

  const onGroupTouchEnd = React.useCallback(() => endDrag(), [endDrag])

  let panelIndex = 0
  let handleIndex = 0

  return (
    <View
      id={idRef.current}
      ref={groupRef}
      data-slot="resizable-panel-group"
      data-direction={resolvedDirection}
      className={cn(
        "flex h-full w-full items-stretch overflow-hidden",
        resolvedDirection === "vertical" ? "flex-col" : "flex-row",
        className
      )}
      {...props}
      onTouchMove={onGroupTouchMove}
      onTouchEnd={onGroupTouchEnd}
      onTouchCancel={onGroupTouchEnd as any}
    >
      {React.Children.map(children as any, (child) => {
        if (!React.isValidElement(child)) return child

        if (isPanelElement(child)) {
          const size = sizes?.[panelIndex]
          const cloned = React.cloneElement(child as any, {
            __size: typeof size === "number" ? size : undefined,
            __direction: resolvedDirection,
          })
          panelIndex += 1
          return cloned
        }

        if (isHandleElement(child)) {
          const leftIndex = panelIndex - 1
          const cloned = React.cloneElement(child as any, {
            __direction: resolvedDirection,
            className: cn(
              resolvedDirection === "horizontal" ? "cursor-col-resize" : "cursor-row-resize",
              (child.props as ResizableHandleProps)?.className
            ),
            onTouchStart: (e: any) => void startDrag(leftIndex, e),
            onMouseDown: (e: any) => void startDrag(leftIndex, e),
            "data-handle-index": handleIndex,
          })
          handleIndex += 1
          return cloned
        }

        return child
      })}
    </View>
  )
}

const ResizablePanel = ({
  className,
  children,
  defaultSize,
  __size,
  ...props
}: ResizablePanelProps) => {
  const parsedDefaultSize = parseDefaultSize(defaultSize)

  return (
    <View
      data-slot="resizable-panel"
      {...props}
      className={cn("flex min-h-0 min-w-0 flex-col overflow-hidden", className)}
      style={{
        flexBasis: 0,
        flexGrow: __size ?? parsedDefaultSize ?? 1,
        flexShrink: 1,
        minWidth: 0,
        minHeight: 0,
        ...(props.style as Record<string, any>),
      }}
    >
      {children}
    </View>
  )
}

const ResizableHandle = ({
  withHandle,
  className,
  __direction,
  ...props
}: ResizableHandleProps) => (
  <View
    data-slot="resizable-handle"
    {...props}
    className={cn(
      "relative flex shrink-0 items-center justify-center bg-transparent",
      __direction === "vertical" ? "h-3 self-stretch" : "w-3 self-stretch",
      className
    )}
  >
    <View
      className={cn(
        "absolute bg-border",
        __direction === "vertical"
          ? "inset-x-0 top-1/2 -translate-y-1/2"
          : "inset-y-0 left-1/2 -translate-x-1/2"
      )}
      style={__direction === "vertical" ? { height: "1PX" } : { width: "1PX" }}
    />
    {withHandle ? <View className="z-10 flex h-6 w-3 items-center justify-center rounded-md bg-border">
        <View
          className={cn(
            "rounded-full bg-background/80",
            __direction === "vertical" ? "h-1 w-6" : "h-6 w-1"
          )}
        />
      </View> : null}
  </View>
)

;(ResizablePanel as any).displayName = "ResizablePanel"
;(ResizableHandle as any).displayName = "ResizableHandle"

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
