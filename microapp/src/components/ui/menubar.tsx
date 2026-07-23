import * as React from "react"
import { ScrollView, View, type ViewProps } from "@tarojs/components"
import { Check, ChevronRight } from "lucide-taro"

import { Portal } from "./portal"
import { computePosition, getRectById } from "@/lib/measure"
import { isH5 } from "@/lib/platform"
import { cn } from "@/lib/utils"

type MenuSide = "top" | "bottom" | "left" | "right"
type MenuAlign = "start" | "center" | "end"

const MenubarContext = React.createContext<{
  openMenu?: string
  setOpenMenu?: (id: string | undefined) => void
} | null>(null)

const MenubarMenuContext = React.createContext<{
  id: string
  open: boolean
  onOpenChange: (open: boolean) => void
  triggerId: string
} | null>(null)

const MenubarRadioGroupContext = React.createContext<{
  value?: string
  onValueChange?: (value: string) => void
} | null>(null)

const MenubarSubContext = React.createContext<{
  open?: boolean
  onOpenChange?: (open: boolean) => void
  triggerId: string
} | null>(null)

function Menubar({ className, ...props }: ViewProps) {
  const [openMenu, setOpenMenu] = React.useState<string | undefined>()

  return (
    <MenubarContext.Provider value={{ openMenu, setOpenMenu }}>
      <View
        data-slot="menubar"
        className={cn(
          "relative z-[60] flex h-8 items-center gap-0.5 rounded-lg border p-[3px]",
          className
        )}
        {...props}
      />
    </MenubarContext.Provider>
  )
}

function MenubarMenu({ children }: { children?: React.ReactNode }) {
  const context = React.useContext(MenubarContext)
  const id = React.useRef(`menubar-menu-${Math.random().toString(36).slice(2, 10)}`)
  const triggerId = React.useRef(`${id.current}-trigger`)

  const open = context?.openMenu === id.current
  const onOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      context?.setOpenMenu?.(nextOpen ? id.current : undefined)
    },
    [context]
  )

  return (
    <MenubarMenuContext.Provider
      value={{ id: id.current, open, onOpenChange, triggerId: triggerId.current }}
    >
      {children}
    </MenubarMenuContext.Provider>
  )
}

function MenubarGroup({ ...props }: ViewProps) {
  return <View data-slot="menubar-group" {...props} />
}

function MenubarPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function MenubarTrigger({
  className,
  onClick,
  ...props
}: ViewProps) {
  const menu = React.useContext(MenubarMenuContext)

  return (
    <View
      id={menu?.triggerId}
      data-slot="menubar-trigger"
      data-state={menu?.open ? "open" : "closed"}
      aria-expanded={menu?.open}
      className={cn(
        "flex items-center rounded-sm px-1.5 py-[2px] text-sm font-medium outline-hidden select-none hover:bg-muted",
        menu?.open && "bg-muted",
        className
      )}
      onClick={(event) => {
        event.stopPropagation()
        menu?.onOpenChange(!menu.open)
        onClick?.(event)
      }}
      {...props}
    />
  )
}

function MenubarContent({
  className,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  children,
  ...props
}: ViewProps & {
  align?: MenuAlign
  side?: MenuSide
  sideOffset?: number
}) {
  const menu = React.useContext(MenubarMenuContext)
  const contentId = React.useRef(`menubar-content-${Math.random().toString(36).slice(2, 10)}`)
  const [position, setPosition] = React.useState<{ left: number; top: number } | null>(null)

  React.useEffect(() => {
    if (!menu?.open) {
      setPosition(null)
      return
    }

    let cancelled = false

    const updatePosition = async () => {
      const [triggerRect, contentRect] = await Promise.all([
        getRectById(menu.triggerId),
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
  }, [align, menu, side, sideOffset])

  React.useEffect(() => {
    if (!menu?.open || !isH5() || typeof document === "undefined") return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        menu.onOpenChange(false)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [menu])

  if (!menu?.open) return null

  const overlayStyle =
    position && side === "bottom"
      ? ({ top: Math.max(position.top - sideOffset, 0) } as React.CSSProperties)
      : undefined

  return (
    <Portal>
      <View
        className="fixed inset-0 z-40 bg-transparent"
        style={overlayStyle}
        onClick={() => menu.onOpenChange(false)}
      />
      <View
        id={contentId.current}
        data-slot="menubar-content"
        data-state="open"
        data-side={side}
        className={cn(
          "fixed z-50 min-w-36 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10",
          className
        )}
        style={
          position
            ? ({ left: position.left, top: position.top } as React.CSSProperties)
            : ({
                left: 0,
                top: 0,
                opacity: 0,
                pointerEvents: "none",
              } as React.CSSProperties)
        }
        onClick={(event) => event.stopPropagation()}
        {...props}
      >
        <ScrollView scrollY className="max-h-[50vh] overflow-x-hidden overflow-y-auto">
          {children}
        </ScrollView>
      </View>
    </Portal>
  )
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  disabled,
  closeOnSelect = true,
  onClick,
  ...props
}: ViewProps & {
  inset?: boolean
  variant?: "default" | "destructive"
  disabled?: boolean
  closeOnSelect?: boolean
}) {
  const menu = React.useContext(MenubarMenuContext)

  return (
    <View
      data-slot="menubar-item"
      data-inset={inset ? "" : undefined}
      data-variant={variant}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group/menubar-item relative flex cursor-default select-none items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden transition-colors [&_svg:not([class*='size-'])]:size-4",
        inset && "pl-7",
        variant === "destructive" && "text-destructive",
        disabled && "pointer-events-none opacity-50",
        className
      )}
      onClick={(event) => {
        if (disabled) return
        onClick?.(event)
        if (closeOnSelect) menu?.onOpenChange(false)
      }}
      {...props}
    />
  )
}

function MenubarCheckboxItem({
  className,
  children,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  inset,
  disabled,
  closeOnSelect = false,
  onClick,
  ...props
}: ViewProps & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  inset?: boolean
  disabled?: boolean
  closeOnSelect?: boolean
}) {
  const menu = React.useContext(MenubarMenuContext)
  const [checkedState, setCheckedState] = React.useState(defaultChecked)
  const checked = checkedProp !== undefined ? checkedProp : checkedState

  return (
    <View
      data-slot="menubar-checkbox-item"
      data-inset={inset ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-state={checked ? "checked" : "unchecked"}
      className={cn(
        "relative flex cursor-default select-none items-center gap-1.5 rounded-md py-1 pr-1.5 pl-7 text-sm outline-hidden transition-colors",
        inset && "pl-7",
        disabled && "pointer-events-none opacity-50",
        className
      )}
      onClick={(event) => {
        if (disabled) return
        const nextChecked = !checked
        if (checkedProp === undefined) {
          setCheckedState(nextChecked)
        }
        onCheckedChange?.(nextChecked)
        onClick?.(event)
        if (closeOnSelect) menu?.onOpenChange(false)
      }}
      {...props}
    >
      <View className="pointer-events-none absolute left-1.5 flex size-4 items-center justify-center">
        {checked ? <Check size={16} color="#666" /> : null}
      </View>
      {children}
    </View>
  )
}

function MenubarRadioGroup({
  value: valueProp,
  defaultValue,
  onValueChange,
  ...props
}: ViewProps & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}) {
  const [valueState, setValueState] = React.useState<string | undefined>(defaultValue)
  const value = valueProp !== undefined ? valueProp : valueState

  const handleValueChange = React.useCallback(
    (nextValue: string) => {
      if (valueProp === undefined) {
        setValueState(nextValue)
      }
      onValueChange?.(nextValue)
    },
    [onValueChange, valueProp]
  )

  return (
    <MenubarRadioGroupContext.Provider value={{ value, onValueChange: handleValueChange }}>
      <View data-slot="menubar-radio-group" {...props} />
    </MenubarRadioGroupContext.Provider>
  )
}

function MenubarRadioItem({
  className,
  children,
  value,
  checked: checkedProp,
  inset,
  disabled,
  closeOnSelect = false,
  onClick,
  ...props
}: ViewProps & {
  value: string
  checked?: boolean
  inset?: boolean
  disabled?: boolean
  closeOnSelect?: boolean
}) {
  const menu = React.useContext(MenubarMenuContext)
  const group = React.useContext(MenubarRadioGroupContext)
  const checked = checkedProp !== undefined ? checkedProp : group?.value === value

  return (
    <View
      data-slot="menubar-radio-item"
      data-inset={inset ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-state={checked ? "checked" : "unchecked"}
      className={cn(
        "relative flex cursor-default select-none items-center gap-1.5 rounded-md py-1 pr-1.5 pl-7 text-sm outline-hidden transition-colors",
        inset && "pl-7",
        disabled && "pointer-events-none opacity-50",
        className
      )}
      onClick={(event) => {
        console.log(event)
        if (disabled) return
        group?.onValueChange?.(value)
        onClick?.(event)
        if (closeOnSelect) menu?.onOpenChange(false)
      }}
      {...props}
    >
      <View className="pointer-events-none absolute left-1.5 flex size-4 items-center justify-center">
        {checked ? <Check size={16} color="#666" /> : null}
      </View>
      {children}
    </View>
  )
}

function MenubarLabel({
  className,
  inset,
  ...props
}: ViewProps & {
  inset?: boolean
}) {
  return (
    <View
      data-slot="menubar-label"
      data-inset={inset ? "" : undefined}
      className={cn("px-1.5 py-1 text-sm font-medium", inset && "pl-7", className)}
      {...props}
    />
  )
}

function MenubarSeparator({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="menubar-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function MenubarShortcut({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="menubar-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function MenubarSub({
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
  const menu = React.useContext(MenubarMenuContext)
  const [openState, setOpenState] = React.useState(defaultOpen ?? false)
  const open = openProp !== undefined ? openProp : openState
  const triggerId = React.useRef(`menubar-sub-trigger-${Math.random().toString(36).slice(2, 10)}`)

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (openProp === undefined) {
        setOpenState(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [onOpenChange, openProp]
  )

  React.useEffect(() => {
    if (!menu?.open && open) {
      handleOpenChange(false)
    }
  }, [handleOpenChange, menu?.open, open])

  return (
    <MenubarSubContext.Provider
      value={{ open, onOpenChange: handleOpenChange, triggerId: triggerId.current }}
    >
      {children}
    </MenubarSubContext.Provider>
  )
}

function MenubarSubTrigger({
  className,
  inset,
  disabled,
  children,
  onClick,
  ...props
}: ViewProps & {
  inset?: boolean
  disabled?: boolean
}) {
  const sub = React.useContext(MenubarSubContext)

  return (
    <View
      id={sub?.triggerId}
      data-slot="menubar-sub-trigger"
      data-inset={inset ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-state={sub?.open ? "open" : "closed"}
      className={cn(
        "relative flex cursor-default select-none items-center justify-between gap-1.5 rounded-md px-1.5 py-1 text-sm transition-colors",
        inset && "pl-7",
        sub?.open && "bg-accent text-accent-foreground",
        disabled && "pointer-events-none opacity-50",
        className
      )}
      onClick={(event) => {
        event.stopPropagation()
        if (disabled) return
        sub?.onOpenChange?.(!sub.open)
        onClick?.(event)
      }}
      {...props}
    >
      <View>{children}</View>
      <View className="flex items-center justify-center opacity-50">
        <ChevronRight size={16} color="#666" />
      </View>
    </View>
  )
}

function MenubarSubContent({
  className,
  align = "start",
  side = "right",
  sideOffset = 4,
  children,
  ...props
}: ViewProps & {
  align?: MenuAlign
  side?: MenuSide
  sideOffset?: number
}) {
  const menu = React.useContext(MenubarMenuContext)
  const sub = React.useContext(MenubarSubContext)
  const contentId = React.useRef(`menubar-sub-content-${Math.random().toString(36).slice(2, 10)}`)
  const [position, setPosition] = React.useState<{ left: number; top: number } | null>(null)

  React.useEffect(() => {
    if (!menu?.open || !sub?.open) {
      setPosition(null)
      return
    }

    let cancelled = false

    const updatePosition = async () => {
      const [triggerRect, contentRect] = await Promise.all([
        getRectById(sub.triggerId),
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
  }, [align, menu?.open, side, sideOffset, sub])

  if (!menu?.open || !sub?.open) return null

  return (
    <Portal>
      <View
        id={contentId.current}
        data-slot="menubar-sub-content"
        data-state="open"
        data-side={side}
        className={cn(
          "fixed z-50 min-w-32 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10",
          className
        )}
        style={
          position
            ? ({ left: position.left, top: position.top } as React.CSSProperties)
            : ({
                left: 0,
                top: 0,
                opacity: 0,
                pointerEvents: "none",
              } as React.CSSProperties)
        }
        onClick={(event) => event.stopPropagation()}
        {...props}
      >
        <ScrollView scrollY className="max-h-[50vh] overflow-x-hidden overflow-y-auto">
          {children}
        </ScrollView>
      </View>
    </Portal>
  )
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
