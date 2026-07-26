import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

const CardContext = React.createContext<{
  size: "default" | "sm"
}>({
  size: "default",
})

function Card({
  className,
  size = "default",
  children,
  ...props
}: ViewProps & { size?: "default" | "sm" }) {
  const hasFooter = React.useMemo(
    () =>
      React.Children.toArray(children).some(
        (child) => React.isValidElement(child) && child.type === CardFooter
      ),
    [children]
  )

  return (
    <CardContext.Provider value={{ size }}>
      <View
        data-slot="card"
        data-size={size}
        className={cn(
          "group/card flex flex-col overflow-hidden rounded-2xl bg-card/95 text-sm text-card-foreground shadow-[0_16px_40px_rgba(0,0,0,0.16)] ring-1 ring-border has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-2xl *:[img:last-child]:rounded-b-2xl",
          size === "sm" ? "gap-3 py-3.5" : "gap-4 py-5",
          hasFooter && "pb-0",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </CardContext.Provider>
  )
}

function CardHeader({ className, children, ...props }: ViewProps) {
  const { size } = React.useContext(CardContext)
  const childArray = React.Children.toArray(children)
  const hasAction = childArray.some(
    (child) => React.isValidElement(child) && child.type === CardAction
  )
  const hasDescription = childArray.some(
    (child) => React.isValidElement(child) && child.type === CardDescription
  )

  return (
    <View
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-2xl",
        size === "sm" ? "px-3" : "px-4",
        hasAction && "grid-cols-[1fr_auto]",
        hasDescription && "grid-rows-[auto_auto]",
        size === "sm" ? "[.border-b]:pb-3" : "[.border-b]:pb-4",
        className
      )}
      {...props}
    >
      {children}
    </View>
  )
}

function CardTitle({ className, ...props }: ViewProps) {
  const { size } = React.useContext(CardContext)
  return (
    <View
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-semibold tracking-tight",
        size === "sm" && "text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: ViewProps) {
  const { size } = React.useContext(CardContext)
  return (
    <View
      data-slot="card-content"
      className={cn(size === "sm" ? "px-3" : "px-4", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: ViewProps) {
  const { size } = React.useContext(CardContext)
  return (
    <View
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-2xl border-t bg-muted/50",
        size === "sm" ? "p-3" : "p-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
