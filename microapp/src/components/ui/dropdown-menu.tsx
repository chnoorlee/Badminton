import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Check, ChevronRight, Circle } from "lucide-taro"

const DropdownMenuContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
}>({ open: false, onOpenChange: () => {} })

type DropdownMenuTriggerRenderProps = Omit<ViewProps, "children"> & {
  "data-slot": "dropdown-menu-trigger"
  "aria-expanded": boolean
}

type DropdownMenuTriggerClickEvent = Parameters<
  NonNullable<ViewProps["onClick"]>
>[0]

type DropdownMenuTriggerProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  render?:
    | React.ReactElement
    | ((props: DropdownMenuTriggerRenderProps) => React.ReactNode)
}

function DropdownMenu({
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
    <DropdownMenuContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
      }}
    >
      <View data-slot="dropdown-menu" className="relative z-50 inline-block">
        {children}
      </View>
    </DropdownMenuContext.Provider>
  )
}

function DropdownMenuTrigger({
  children,
  render,
  onClick,
  ...props
}: DropdownMenuTriggerProps) {
  const { onOpenChange, open } = React.useContext(DropdownMenuContext)
  const handleClick = (event: DropdownMenuTriggerClickEvent) => {
    onClick?.(event)
    onOpenChange(!open)
  }

  const triggerProps: DropdownMenuTriggerRenderProps = {
    "data-slot": "dropdown-menu-trigger",
    "aria-expanded": open,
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
        onClick: (event: DropdownMenuTriggerClickEvent) => {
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

function DropdownMenuPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuContent({
  className,
  children,
  sideOffset: _sideOffset,
  ...props
}: ViewProps & { sideOffset?: number }) {
  const { open, onOpenChange } = React.useContext(DropdownMenuContext)
  if (!open) return null

  return (
    <>
      <View className="fixed inset-0 z-40" onClick={() => onOpenChange(false)} />
      <View
        data-slot="dropdown-menu-content"
        className={cn(
          "absolute top-full left-0 z-50 mt-1 min-w-[8rem] overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-md",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </>
  )
}

function DropdownMenuGroup({ ...props }: ViewProps) {
  return <View data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: ViewProps & { inset?: boolean; variant?: "default" | "destructive" }) {
  const { onOpenChange } = React.useContext(DropdownMenuContext)
  return (
    <View
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none active:bg-accent active:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        variant === "destructive" &&
          "text-destructive active:bg-destructive/10 active:text-destructive",
        inset && "pl-8",
        className
      )}
      onClick={(event) => {
        props.onClick?.(event)
        onOpenChange(false)
      }}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  onCheckedChange,
  ...props
}: ViewProps & {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
}) {
  return (
    <View
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        "relative flex items-center gap-2 rounded-sm py-1.5 pl-8 pr-2 text-sm outline-hidden select-none active:bg-accent active:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      onClick={() => onCheckedChange?.(!checked)}
      {...props}
    >
      <View className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        {checked ? <Check className="size-4" /> : null}
      </View>
      {children}
    </View>
  )
}

function DropdownMenuRadioGroup({
  children,
  ...props
}: ViewProps) {
  return (
    <View data-slot="dropdown-menu-radio-group" {...props}>
      {children}
    </View>
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  checked,
  ...props
}: ViewProps & { checked?: boolean }) {
  return (
    <View
      data-slot="dropdown-menu-radio-item"
      className={cn(
        "relative flex items-center gap-2 rounded-sm py-1.5 pl-8 pr-2 text-sm outline-hidden select-none active:bg-accent active:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <View className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        {checked ? <Circle className="size-2 fill-current" /> : null}
      </View>
      {children}
    </View>
  )
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: ViewProps & { inset?: boolean }) {
  return (
    <View
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 text-sm font-medium",
        inset && "pl-8",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

const DropdownMenuSubContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
}>({ open: false, onOpenChange: () => {} })

function DropdownMenuSub({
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
    <DropdownMenuSubContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!controlled) setInternal(v)
          onOpenChange?.(v)
        },
      }}
    >
      {children}
    </DropdownMenuSubContext.Provider>
  )
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ViewProps & { inset?: boolean }) {
  const { onOpenChange, open } = React.useContext(DropdownMenuSubContext)
  return (
    <View
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      data-state={open ? "open" : "closed"}
      className={cn(
        "flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        open && "bg-accent",
        inset && "pl-8",
        className
      )}
      onClick={() => onOpenChange(!open)}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto" />
    </View>
  )
}

function DropdownMenuSubContent({
  className,
  ...props
}: ViewProps) {
  const { open } = React.useContext(DropdownMenuSubContext)
  if (!open) return null

  return (
    <View
      data-slot="dropdown-menu-sub-content"
      className={cn(
        "z-50 min-w-[8rem] overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
}
