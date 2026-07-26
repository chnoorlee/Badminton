import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { collectDataIconState } from "@/components/ui/helpers"

const TabsContext = React.createContext<{
  value?: string
  onValueChange?: (value: string) => void
  orientation?: "horizontal" | "vertical"
}>({})

const TabsListContext = React.createContext<{
  variant?: "default" | "line"
}>({})

function Tabs({
  className,
  orientation = "horizontal",
  value: valueProp,
  defaultValue,
  onValueChange,
  children,
  ...props
}: ViewProps & {
  orientation?: "horizontal" | "vertical"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}) {
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : internal

  return (
    <TabsContext.Provider
      value={{
        value,
        onValueChange: (v) => {
          if (!controlled) setInternal(v)
          onValueChange?.(v)
        },
        orientation,
      }}
    >
      <View
        data-slot="tabs"
        className={cn(
          "group/tabs flex gap-2",
          orientation === "horizontal" && "flex-col",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </TabsContext.Provider>
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center p-1 text-muted-foreground",
  {
    variants: {
      variant: {
        default: "rounded-lg bg-muted",
        line: "gap-1 rounded-none bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: ViewProps & VariantProps<typeof tabsListVariants> & { variant?: "default" | "line" }) {
  const tabs = React.useContext(TabsContext)

  return (
    <TabsListContext.Provider value={{ variant }}>
      <View
        data-slot="tabs-list"
        className={cn(
          tabsListVariants({ variant }),
          tabs.orientation === "horizontal" && "h-8",
          tabs.orientation === "vertical" && "h-fit flex-col",
          className
        )}
        {...props}
      />
    </TabsListContext.Provider>
  )
}

function TabsTrigger({
  className,
  value,
  children,
  disabled,
  ...props
}: ViewProps & { value: string; disabled?: boolean }) {
  const ctx = React.useContext(TabsContext)
  const list = React.useContext(TabsListContext)
  const isActive = ctx.value === value
  const { hasInlineStartIcon, hasInlineEndIcon } = React.useMemo(
    () => collectDataIconState(children),
    [children]
  )

  return (
    <View
      data-slot="tabs-trigger"
      aria-disabled={disabled || undefined}
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        ctx.orientation === "vertical" && "w-full justify-start",
        list.variant === "line" && "bg-transparent",
        hasInlineStartIcon && "pl-1",
        hasInlineEndIcon && "pr-1",
        isActive &&
          "bg-background text-foreground dark:border-input dark:bg-input/30 dark:text-foreground",
        list.variant === "default" && isActive && "shadow-sm",
        list.variant === "line" &&
          isActive &&
          "bg-transparent shadow-none dark:border-transparent dark:bg-transparent",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity",
        ctx.orientation === "horizontal" &&
          "after:inset-x-0 after:bottom-[-5px] after:h-0.5",
        ctx.orientation === "vertical" &&
          "after:inset-y-0 after:-right-1 after:w-0.5",
        list.variant === "line" && isActive && "after:opacity-100",
        className
      )}
      onClick={() => {
        if (disabled) return
        ctx.onValueChange?.(value)
      }}
      {...props}
    >
      {children}
    </View>
  )
}

function TabsContent({
  className,
  value,
  children,
  ...props
}: ViewProps & { value: string }) {
  const ctx = React.useContext(TabsContext)
  if (ctx.value !== value) return null

  return (
    <View
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    >
      {children}
    </View>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
