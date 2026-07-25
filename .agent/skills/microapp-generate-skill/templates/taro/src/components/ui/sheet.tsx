import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { X } from "lucide-taro"

const SheetContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
}>({ open: false, onOpenChange: () => {} })

function Sheet({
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
    <SheetContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
      }}
    >
      {children}
    </SheetContext.Provider>
  )
}

function SheetTrigger({ children, ...props }: ViewProps) {
  const { onOpenChange } = React.useContext(SheetContext)
  return (
    <View data-slot="sheet-trigger" onClick={() => onOpenChange(true)} {...props}>
      {children}
    </View>
  )
}

function SheetClose({ children, ...props }: ViewProps) {
  const { onOpenChange } = React.useContext(SheetContext)
  return (
    <View data-slot="sheet-close" onClick={() => onOpenChange(false)} {...props}>
      {children}
    </View>
  )
}

function SheetPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function SheetOverlay({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="sheet-overlay"
      className={cn("fixed inset-0 z-50 bg-black/50", className)}
      {...props}
    />
  )
}

const sheetVariants = cva(
  "fixed z-50 flex flex-col gap-4 bg-background shadow-lg",
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b",
        bottom: "inset-x-0 bottom-0 border-t",
        left: "inset-y-0 left-0 w-3/4 border-r sm:max-w-sm",
        right: "inset-y-0 right-0 w-3/4 border-l sm:max-w-sm",
      },
    },
    defaultVariants: {
      side: "right",
    },
  }
)

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: ViewProps &
  VariantProps<typeof sheetVariants> & { showCloseButton?: boolean }) {
  const ctx = React.useContext(SheetContext)
  if (!ctx.open) return null

  return (
    <View className="fixed inset-0 z-50">
      <SheetOverlay onClick={() => ctx.onOpenChange(false)} />
      <View
        data-slot="sheet-content"
        className={cn(sheetVariants({ side }), "p-4", className)}
        {...props}
      >
        {children}
        {showCloseButton ? <View
            className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-sm opacity-70"
            onClick={() => ctx.onOpenChange(false)}
          >
            <X className="size-4" />
          </View> : null}
      </View>
    </View>
  )
}

function SheetHeader({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="sheet-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="sheet-title"
      className={cn("text-lg font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
