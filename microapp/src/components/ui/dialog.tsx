import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { X } from "lucide-taro"

const DialogContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
}>({ open: false, onOpenChange: () => {} })

function Dialog({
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
  const [internal, setInternal] = React.useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : internal

  return (
    <DialogContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
      }}
    >
      {children}
    </DialogContext.Provider>
  )
}

function DialogTrigger({
  children,
  render,
  ...props
}: Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  render?: React.ReactNode
}) {
  const { onOpenChange } = React.useContext(DialogContext)
  return (
    <View data-slot="dialog-trigger" onClick={() => onOpenChange(true)} {...props}>
      {render ?? children}
    </View>
  )
}

function DialogClose({ children, ...props }: ViewProps) {
  const { onOpenChange } = React.useContext(DialogContext)
  return (
    <View data-slot="dialog-close" onClick={() => onOpenChange(false)} {...props}>
      {children}
    </View>
  )
}

function DialogPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function DialogOverlay({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/50",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showClose = true,
  showCloseButton,
  ...props
}: ViewProps & { showClose?: boolean; showCloseButton?: boolean }) {
  const ctx = React.useContext(DialogContext)
  const shouldShowClose = showCloseButton ?? showClose
  if (!ctx.open) return null

  return (
    <View className="fixed inset-0 z-50 flex items-center justify-center">
      <DialogOverlay onClick={() => ctx.onOpenChange(false)} />
      <View
        data-slot="dialog-content"
        className={cn(
          "relative z-50 grid w-full max-w-lg gap-4 rounded-xl border bg-background p-4 shadow-lg sm:max-w-md",
          className
        )}
        {...props}
      >
        {children}
        {shouldShowClose ? <View
            className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-sm opacity-70"
            onClick={() => ctx.onOpenChange(false)}
          >
            <X className="size-4" />
          </View> : null}
      </View>
    </View>
  )
}

function DialogHeader({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-2 text-center sm:text-left",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
