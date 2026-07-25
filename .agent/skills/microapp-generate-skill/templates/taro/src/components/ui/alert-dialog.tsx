import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

const AlertDialogContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
}>({ open: false, onOpenChange: () => {} })

const AlertDialogContentContext = React.createContext<{
  size: "default" | "sm"
  hasMedia: boolean
}>({
  size: "default",
  hasMedia: false,
})

type AlertDialogTriggerRenderProps = Omit<ViewProps, "children"> & {
  "data-slot": "alert-dialog-trigger"
}

type AlertDialogTriggerClickEvent = Parameters<
  NonNullable<ViewProps["onClick"]>
>[0]

type AlertDialogTriggerProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  render?:
    | React.ReactElement
    | ((props: AlertDialogTriggerRenderProps) => React.ReactNode)
}

type AlertDialogActionProps = ViewProps & VariantProps<typeof buttonVariants>

function AlertDialog({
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
    <AlertDialogContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
      }}
    >
      {children}
    </AlertDialogContext.Provider>
  )
}

function AlertDialogTrigger({
  children,
  render,
  onClick,
  ...props
}: AlertDialogTriggerProps) {
  const { onOpenChange } = React.useContext(AlertDialogContext)
  const handleClick = (event: AlertDialogTriggerClickEvent) => {
    event.stopPropagation()
    onClick?.(event)
    onOpenChange(true)
  }

  const triggerProps: AlertDialogTriggerRenderProps = {
    "data-slot": "alert-dialog-trigger",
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
        onClick: (event: AlertDialogTriggerClickEvent) => {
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

function AlertDialogPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function AlertDialogOverlay({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="alert-dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  children,
  size = "default",
  ...props
}: ViewProps & { size?: "default" | "sm" }) {
  const ctx = React.useContext(AlertDialogContext)

  const hasMedia = React.useMemo(
    () =>
      React.Children.toArray(children).some(
        (child) =>
          React.isValidElement(child) &&
          (child.props as { "data-slot"?: string })["data-slot"] === "alert-dialog-media"
      ),
    [children]
  )

  if (!ctx.open) return null

  return (
    <View className="fixed inset-0 z-50 flex items-center justify-center">
      <AlertDialogOverlay />
      <AlertDialogContentContext.Provider value={{ size, hasMedia }}>
        <View
          data-slot="alert-dialog-content"
          className={cn(
            "group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none",
            size === "sm" ? "max-w-xs" : "max-w-xs sm:max-w-sm",
            className
          )}
          {...props}
        >
          {children}
        </View>
      </AlertDialogContentContext.Provider>
    </View>
  )
}

function AlertDialogHeader({ className, ...props }: ViewProps) {
  const { size, hasMedia } = React.useContext(AlertDialogContentContext)
  return (
    <View
      data-slot="alert-dialog-header"
      className={cn(
        "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center",
        hasMedia && "grid-rows-[auto_auto_1fr] gap-x-4",
        size === "default" && "sm:place-items-start sm:text-left",
        size === "default" && hasMedia && "sm:grid-rows-[auto_1fr]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({ className, ...props }: ViewProps) {
  const { size } = React.useContext(AlertDialogContentContext)
  return (
    <View
      data-slot="alert-dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4",
        size === "sm" && "grid grid-cols-2",
        size !== "sm" && "sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="alert-dialog-title"
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="alert-dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  variant = "default",
  size = "default",
  onClick,
  ...props
}: AlertDialogActionProps) {
  const { onOpenChange } = React.useContext(AlertDialogContext)
  return (
    <Button
      data-slot="alert-dialog-action"
      className={cn(buttonVariants({ variant, size }), "w-full sm:w-auto", className)}
      onClick={(event) => {
        onOpenChange(false)
        onClick?.(event)
      }}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  onClick,
  ...props
}: AlertDialogActionProps) {
  const { onOpenChange } = React.useContext(AlertDialogContext)
  return (
    <View
      data-slot="alert-dialog-cancel"
      className={cn(
        buttonVariants({ variant, size }),
        "mt-2 w-full sm:mt-0 sm:w-auto",
        className
      )}
      onClick={(event) => {
        onOpenChange(false)
        onClick?.(event)
      }}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}
