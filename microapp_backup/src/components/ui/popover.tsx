import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { computePosition, getRectById } from "@/lib/measure"
import { isH5 } from "@/lib/platform"
import { cn } from "@/lib/utils"
import { Portal } from "./portal"

const PopoverContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
  triggerId: string
 }>({
  open: false,
  onOpenChange: () => {},
  triggerId: "",
})

type PopoverTriggerRenderProps = Omit<ViewProps, "children"> & {
  "data-slot": "popover-trigger"
  "aria-expanded": boolean
}

type PopoverTriggerClickEvent = Parameters<
  NonNullable<ViewProps["onClick"]>
>[0]

type PopoverTriggerProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  render?:
    | React.ReactElement
    | ((props: PopoverTriggerRenderProps) => React.ReactNode)
}

function Popover({
  open: openProp,
  defaultOpen,
  onOpenChange,
  children,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}) {
  const triggerId = React.useRef(
    `popover-trigger-${Math.random().toString(36).slice(2, 10)}`
  )
  const [internal, setInternal] = React.useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : internal

  React.useEffect(() => {
    if (!open || !isH5() || typeof document === "undefined") return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange?.(false)
        if (!controlled) setInternal(false)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [controlled, onOpenChange, open])

  return (
    <PopoverContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
        triggerId: triggerId.current,
      }}
    >
      {children}
    </PopoverContext.Provider>
  )
}

function PopoverTrigger({
  children,
  render,
  onClick,
  ...props
}: PopoverTriggerProps) {
  const { open, onOpenChange, triggerId } = React.useContext(PopoverContext)

  const handleClick = (event: PopoverTriggerClickEvent) => {
    onClick?.(event)
    onOpenChange(!open)
  }

  const triggerProps: PopoverTriggerRenderProps = {
    "data-slot": "popover-trigger",
    "aria-expanded": open,
    id: triggerId,
    onClick: handleClick,
    ...props,
  }

  if (render) {
    if (typeof render === "function") {
      return <>{render(triggerProps)}</>
    }

    if (React.isValidElement(render)) {
      const element = render as React.ReactElement<{
        onClick?: ViewProps["onClick"]
      }>

      return React.cloneElement(element, {
        ...triggerProps,
        onClick: (event: PopoverTriggerClickEvent) => {
          element.props.onClick?.(event)
          handleClick(event)
        },
      })
    }
  }

  return (
    <View {...triggerProps}>
      {children}
    </View>
  )
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  side = "bottom",
  children,
  style,
  ...props
}: ViewProps & {
  align?: "start" | "center" | "end"
  sideOffset?: number
  side?: "top" | "right" | "bottom" | "left"
}) {
  const { open, onOpenChange, triggerId } = React.useContext(PopoverContext)
  const contentId = React.useRef(
    `popover-content-${Math.random().toString(36).slice(2, 10)}`
  )
  const [position, setPosition] = React.useState<{
    left: number
    top: number
  } | null>(null)

  React.useEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }

    let cancelled = false

    const updatePosition = async () => {
      const [triggerRect, contentRect] = await Promise.all([
        getRectById(triggerId),
        getRectById(contentId.current),
      ])

      if (cancelled || !triggerRect?.width || !contentRect?.width) return

      setPosition(
        computePosition({
          triggerRect,
          contentRect,
          align,
          side,
          sideOffset,
        })
      )
    }

    const timer =
      typeof requestAnimationFrame !== "undefined"
        ? requestAnimationFrame(() => updatePosition())
        : (setTimeout(() => updatePosition(), 0) as unknown as number)

    return () => {
      cancelled = true
      if (typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(timer)
      } else {
        clearTimeout(timer)
      }
    }
  }, [align, open, side, sideOffset, triggerId])

  if (!open) return null

  const contentStyle = position
    ? ({
        ...(style as object),
        left: position.left,
        top: position.top,
      } as React.CSSProperties)
    : ({
        ...(style as object),
        left: 0,
        top: 0,
        opacity: 0,
        pointerEvents: "none",
      } as React.CSSProperties)

  return (
    <Portal>
      <View
        className="fixed inset-0 z-40"
        onClick={() => onOpenChange(false)}
      />
      <View
        id={contentId.current}
        data-slot="popover-content"
        data-state="open"
        data-align={align}
        data-side={side}
        className={cn(
          "fixed z-50 w-72 origin-[var(--transform-origin)] rounded-lg border bg-popover p-4 text-popover-foreground shadow-md outline-hidden",
          className
        )}
        style={contentStyle}
        onClick={(event) => event.stopPropagation()}
        {...props}
      >
        {children}
      </View>
    </Portal>
  )
}

function PopoverAnchor({ children, ...props }: ViewProps) {
  return (
    <View data-slot="popover-anchor" {...props}>
      {children}
    </View>
  )
}

function PopoverHeader({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="popover-header"
      className={cn("grid gap-1.5", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="popover-title"
      className={cn("font-medium leading-none", className)}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="popover-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverAnchor,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
}
