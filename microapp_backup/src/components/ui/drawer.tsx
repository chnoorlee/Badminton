import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

const DrawerContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
  direction?: "bottom" | "top" | "left" | "right"
}>({ open: false, onOpenChange: () => {}, direction: "bottom" })

function Drawer({
  open: openProp,
  defaultOpen,
  onOpenChange,
  direction = "bottom",
  children,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  direction?: "bottom" | "top" | "left" | "right"
  children?: React.ReactNode
}) {
  const [internal, setInternal] = React.useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : internal

  return (
    <DrawerContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
        direction,
      }}
    >
      {children}
    </DrawerContext.Provider>
  )
}

function DrawerTrigger({ children, ...props }: ViewProps) {
  const { onOpenChange } = React.useContext(DrawerContext)
  return (
    <View data-slot="drawer-trigger" onClick={() => onOpenChange(true)} {...props}>
      {children}
    </View>
  )
}

function DrawerPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function DrawerClose({ children, ...props }: ViewProps) {
  const { onOpenChange } = React.useContext(DrawerContext)
  return (
    <View data-slot="drawer-close" onClick={() => onOpenChange(false)} {...props}>
      {children}
    </View>
  )
}

function DrawerOverlay({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="drawer-overlay"
      className={cn("fixed inset-0 z-50 bg-black/50", className)}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  children,
  ...props
}: ViewProps) {
  const { open, onOpenChange, direction } = React.useContext(DrawerContext)
  if (!open) return null

  return (
    <View className="fixed inset-0 z-50">
      <DrawerOverlay onClick={() => onOpenChange(false)} />
      <View
        data-slot="drawer-content"
        data-direction={direction}
        className={cn(
          "group/drawer-content fixed z-50 flex h-auto flex-col bg-popover text-sm text-popover-foreground",
          direction === "bottom" &&
            "inset-x-0 bottom-0 mt-24 max-h-[80vh] rounded-t-xl border-t",
          direction === "top" &&
            "inset-x-0 top-0 mb-24 max-h-[80vh] rounded-b-xl border-b",
          direction === "left" &&
            "inset-y-0 left-0 w-3/4 rounded-r-xl border-r sm:max-w-sm",
          direction === "right" &&
            "inset-y-0 right-0 w-3/4 rounded-l-xl border-l sm:max-w-sm",
          className
        )}
        {...props}
      >
        {direction === "bottom" && (
          <View className="mx-auto mt-4 h-1 w-[100px] shrink-0 rounded-full bg-muted" />
        )}
        {children}
      </View>
    </View>
  )
}

function DrawerHeader({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="drawer-header"
      className={cn("flex flex-col gap-0.5 p-4 text-center md:text-left", className)}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="drawer-title"
      className={cn("font-heading text-base font-medium text-foreground", className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
