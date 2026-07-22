import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { collectDataIconState } from "@/components/ui/helpers"
import { toggleVariants } from "@/components/ui/toggle"

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
    disabled?: boolean
    value: string[]
    toggle: (value: string) => void
    type: "single" | "multiple"
  }
>({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal",
  disabled: false,
  value: [],
  toggle: () => {},
  type: "single",
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  orientation = "horizontal",
  type = "single",
  multiple = false,
  disabled = false,
  value: valueProp,
  defaultValue,
  onValueChange,
  children,
  ...props
}: ViewProps &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
    type?: "single" | "multiple"
    multiple?: boolean
    disabled?: boolean
    value?: string | string[]
    defaultValue?: string | string[]
    onValueChange?: (value: string | string[]) => void
  }) {
  const normalizeValue = React.useCallback((nextValue?: string | string[]) => {
    if (nextValue === undefined) return []
    return Array.isArray(nextValue) ? nextValue : nextValue ? [nextValue] : []
  }, [])

  const [internal, setInternal] = React.useState<string[]>(() => normalizeValue(defaultValue))
  const controlled = valueProp !== undefined
  const value = controlled ? normalizeValue(valueProp) : internal
  const isMultiple = multiple || type === "multiple"
  const resolvedType = isMultiple ? "multiple" : "single"

  const toggle = React.useCallback(
    (itemValue: string) => {
      if (disabled) return

      let next: string[]
      if (isMultiple) {
        next = value.includes(itemValue)
          ? value.filter((v) => v !== itemValue)
          : [...value, itemValue]
      } else {
        next = value.includes(itemValue) ? [] : [itemValue]
      }
      if (!controlled) setInternal(next)
      onValueChange?.(isMultiple ? next : next[0] ?? "")
    },
    [value, isMultiple, controlled, onValueChange, disabled]
  )

  return (
    <View
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      aria-disabled={disabled}
      data-disabled={disabled ? "" : undefined}
      style={{ "--gap": String(spacing) } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg",
        size === "sm" && "rounded-[min(var(--radius-md),10px)]",
        orientation === "vertical" && "flex-col items-stretch",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation, disabled, value, toggle, type: resolvedType }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </View>
  )
}

function ToggleGroupItem({
  className,
  children,
  value,
  variant = "default",
  size = "default",
  disabled = false,
  ...props
}: ViewProps &
  VariantProps<typeof toggleVariants> & {
    value: string
    disabled?: boolean
  }) {
  const context = React.useContext(ToggleGroupContext)
  const pressed = context.value.includes(value)
  const isDisabled = context.disabled || disabled
  const { onClick, ...restProps } = props
  const resolvedVariant = context.variant || variant
  const resolvedSize = context.size || size
  const isConnected = (context.spacing ?? 0) === 0
  const isHorizontal = context.orientation !== "vertical"
  const { hasInlineStartIcon, hasInlineEndIcon } = React.useMemo(
    () => collectDataIconState(children),
    [children]
  )

  return (
    <View
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      aria-pressed={pressed}
      aria-disabled={isDisabled}
      data-state={pressed ? "on" : "off"}
      data-disabled={isDisabled ? "" : undefined}
      className={cn(
        "shrink-0 focus:z-10 focus-visible:z-10",
        isConnected && "rounded-none px-2",
        isConnected && hasInlineStartIcon && "pl-1.5",
        isConnected && hasInlineEndIcon && "pr-1.5",
        isConnected && isHorizontal && "first:rounded-l-lg last:rounded-r-lg",
        isConnected && !isHorizontal && "first:rounded-t-lg last:rounded-b-lg",
        isConnected &&
          isHorizontal &&
          resolvedVariant === "outline" &&
          "border-l-0 first:border-l",
        isConnected &&
          !isHorizontal &&
          resolvedVariant === "outline" &&
          "border-t-0 first:border-t",
        toggleVariants({
          variant: resolvedVariant,
          size: resolvedSize,
        }),
        pressed && "bg-muted",
        isDisabled && "pointer-events-none opacity-50",
        className
      )}
      onClick={(event) => {
        if (isDisabled) return
        context.toggle(value)
        onClick?.(event)
      }}
      {...restProps}
    >
      {children}
    </View>
  )
}

export { ToggleGroup, ToggleGroupItem }
