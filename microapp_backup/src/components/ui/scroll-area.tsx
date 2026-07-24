import * as React from "react"
import { ScrollView, View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

type ScrollAreaProps = Omit<
  React.ComponentPropsWithoutRef<typeof ScrollView>,
  "scrollX" | "scrollY"
>

function resolveScrollAxis(children: React.ReactNode) {
  let hasHorizontalBar = false
  let hasVerticalBar = false

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child) || child.type !== ScrollBar) {
      return
    }

    if (child.props.orientation === "horizontal") {
      hasHorizontalBar = true
      return
    }

    hasVerticalBar = true
  })

  if (hasHorizontalBar && hasVerticalBar) {
    return "both"
  }

  if (hasHorizontalBar) {
    return "horizontal"
  }

  return "vertical"
}

function ScrollArea({
  className,
  children,
  ...props
}: ScrollAreaProps) {
  const resolvedOrientation = resolveScrollAxis(children)

  return (
    <ScrollView
      data-slot="scroll-area"
      scrollY={resolvedOrientation === "vertical" || resolvedOrientation === "both"}
      scrollX={resolvedOrientation === "horizontal" || resolvedOrientation === "both"}
      className={cn("relative", className)}
      {...props}
    >
      {children}
    </ScrollView>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ViewProps & { orientation?: "horizontal" | "vertical" }) {
  return (
    <View
      data-slot="scroll-bar"
      data-orientation={orientation}
      className={cn(
        "flex touch-none select-none p-px transition-colors",
        orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent",
        className
      )}
      {...props}
    />
  )
}

export { ScrollArea, ScrollBar }
