import * as React from "react"
import { ScrollView, View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Check, ChevronDown } from "lucide-taro"
import { getRectById, getViewport } from "@/lib/measure"
import { Portal } from "@/components/ui/portal"

type SelectItemValue = string | null

type SelectOption = {
  label: React.ReactNode
  value: SelectItemValue
}

const isEmptyValue = (value: SelectItemValue | undefined) =>
  value === null || value === undefined || value === ""

const SelectContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
  value?: SelectItemValue
  onValueChange?: (value: SelectItemValue) => void
  triggerId: string
  selectedLabel?: React.ReactNode
  setSelectedLabel: (label?: React.ReactNode) => void
  placeholder?: React.ReactNode
}>({
  open: false,
  onOpenChange: () => {},
  triggerId: "",
  setSelectedLabel: () => {},
})

function Select({
  open: openProp,
  defaultOpen,
  onOpenChange,
  value: valueProp,
  defaultValue,
  onValueChange,
  items,
  children,
}: {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  value?: SelectItemValue
  defaultValue?: SelectItemValue
  onValueChange?: (value: SelectItemValue) => void
  items?: SelectOption[]
  children?: React.ReactNode
}) {
  const triggerIdRef = React.useRef(
    `select-${Math.random().toString(36).slice(2, 10)}`
  )
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false)
  const [internalValue, setInternalValue] = React.useState<SelectItemValue>(
    defaultValue ?? null
  )
  const [selectedLabel, setSelectedLabel] = React.useState<React.ReactNode>()
  const openControlled = openProp !== undefined
  const valueControlled = valueProp !== undefined
  const open = openControlled ? openProp : internalOpen
  const value = valueControlled ? valueProp : internalValue
  const placeholder = React.useMemo(
    () => items?.find((item) => isEmptyValue(item.value))?.label,
    [items]
  )

  React.useEffect(() => {
    if (isEmptyValue(value)) {
      setSelectedLabel(undefined)
      return
    }

    const matchedItem = items?.find((item) => item.value === value)
    if (matchedItem) {
      setSelectedLabel(matchedItem.label)
    }
  }, [items, value])

  return (
    <SelectContext.Provider
      value={{
        open,
        onOpenChange: (v) => {
          if (!openControlled) setInternalOpen(v)
          onOpenChange?.(v)
        },
        value,
        onValueChange: (v) => {
          if (!valueControlled) setInternalValue(v)
          onValueChange?.(v)
        },
        triggerId: triggerIdRef.current,
        selectedLabel,
        setSelectedLabel,
        placeholder,
      }}
    >
      {children}
    </SelectContext.Provider>
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: ViewProps & {
  size?: "default" | "sm"
}) {
  const { onOpenChange, open, triggerId } = React.useContext(SelectContext)
  return (
    <View
      id={triggerId}
      data-slot="select-trigger"
      data-size={size}
      aria-expanded={open}
      className={cn(
        "flex w-fit items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm whitespace-nowrap transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>span]:line-clamp-1",
        size === "default" && "h-8",
        size === "sm" && "h-7 rounded-[min(var(--radius-md),12px)]",
        className
      )}
      onClick={() => onOpenChange(!open)}
      {...props}
    >
      {children}
      <ChevronDown className="opacity-50" size={16} />
    </View>
  )
}

function SelectValue({
  placeholder,
  className,
  ...props
}: ViewProps & { placeholder?: string }) {
  const { value, selectedLabel, placeholder: contextPlaceholder } =
    React.useContext(SelectContext)
  const hasValue = !isEmptyValue(value)
  const displayValue = selectedLabel || value || placeholder || contextPlaceholder

  return (
    <View
      data-slot="select-value"
      className={cn(
        "line-clamp-1 flex items-center gap-1",
        !hasValue && "text-muted-foreground",
        className
      )}
      {...props}
    >
      {displayValue}
    </View>
  )
}

function SelectContent({
  className,
  children,
  position: _position,
  ...props
}: ViewProps & { position?: string }) {
  const { open, onOpenChange, triggerId } = React.useContext(SelectContext)
  const contentIdRef = React.useRef(
    `select-content-${Math.random().toString(36).slice(2, 10)}`
  )
  const [position, setPosition] = React.useState<{
    left: number
    top: number
    width?: number
  } | null>(null)

  React.useEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }

    let cancelled = false

    const computePosition = async () => {
      const [triggerRect, contentRect] = await Promise.all([
        getRectById(triggerId),
        getRectById(contentIdRef.current),
      ])

      if (cancelled || !triggerRect || !contentRect) return

      const viewport = getViewport()
      const margin = 8
      const nextWidth = Math.max(triggerRect.width, contentRect.width)
      const left = Math.min(
        Math.max(triggerRect.left, margin),
        Math.max(margin, viewport.width - nextWidth - margin)
      )
      const top = Math.min(
        Math.max(triggerRect.top + triggerRect.height + 4, margin),
        Math.max(margin, viewport.height - contentRect.height - margin)
      )

      setPosition({ left, top, width: triggerRect.width })
    }

    const timer = setTimeout(() => {
      void computePosition()
    }, 0)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open, triggerId])

  if (!open) return null

  return (
    <Portal>
      <View className="fixed inset-0 z-40" onClick={() => onOpenChange(false)} />
      <View
        id={contentIdRef.current}
        data-slot="select-content"
        className={cn(
          "fixed z-50 min-w-[8rem] overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md",
          className
        )}
        style={
          position
            ? {
                left: position.left,
                top: position.top,
                width: position.width,
              }
            : {
                left: 0,
                top: 0,
                opacity: 0,
                pointerEvents: "none",
              }
        }
        {...props}
      >
        <ScrollView scrollY className="max-h-[50vh]">
          <View className="w-full p-1">{children}</View>
        </ScrollView>
      </View>
    </Portal>
  )
}

function SelectItem({
  className,
  children,
  value,
  ...props
}: ViewProps & { value: SelectItemValue }) {
  const ctx = React.useContext(SelectContext)
  const isSelected = ctx.value === value

  return (
    <View
      data-slot="select-item"
      data-selected={isSelected || undefined}
      className={cn(
        "relative flex w-full items-center gap-2 rounded-sm py-1.5 pl-8 pr-2 text-sm outline-hidden select-none active:bg-accent active:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        isSelected && "bg-accent text-accent-foreground",
        className
      )}
      onClick={() => {
        ctx.setSelectedLabel(children)
        ctx.onValueChange?.(value)
        ctx.onOpenChange(false)
      }}
      {...props}
    >
      <View className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        {isSelected ? <Check className="size-4" /> : null}
      </View>
      {children}
    </View>
  )
}

function SelectGroup({ ...props }: ViewProps) {
  return <View data-slot="select-group" {...props} />
}

function SelectLabel({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="select-label"
      className={cn("py-1.5 pl-8 pr-2 text-sm font-semibold", className)}
      {...props}
    />
  )
}

function SelectSeparator({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-muted", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    />
  )
}

function SelectScrollDownButton({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
