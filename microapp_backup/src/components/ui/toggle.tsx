import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { collectDataIconState } from "@/components/ui/helpers"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent hover:bg-muted",
      },
      size: {
        default: "h-8 min-w-8 px-2.5",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  pressed: pressedProp,
  defaultPressed,
  onPressedChange,
  disabled = false,
  children,
  ...props
}: ViewProps &
  VariantProps<typeof toggleVariants> & {
    pressed?: boolean
    defaultPressed?: boolean
    onPressedChange?: (pressed: boolean) => void
    disabled?: boolean
  }) {
  const [internalPressed, setInternalPressed] = React.useState(defaultPressed ?? false)
  const isControlled = pressedProp !== undefined
  const pressed = isControlled ? pressedProp : internalPressed
  const { onClick, ...restProps } = props
  const { hasInlineStartIcon, hasInlineEndIcon } = React.useMemo(
    () => collectDataIconState(children),
    [children]
  )

  return (
    <View
      data-slot="toggle"
      aria-pressed={pressed}
      aria-disabled={disabled}
      data-state={pressed ? "on" : "off"}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        toggleVariants({ variant, size }),
        pressed && "bg-muted",
        hasInlineStartIcon && (size === "sm" ? "pl-1.5" : "pl-2"),
        hasInlineEndIcon && (size === "sm" ? "pr-1.5" : "pr-2"),
        disabled && "pointer-events-none opacity-50"
        ,
        className
      )}
      onClick={(event) => {
        if (disabled) return
        const next = !pressed
        if (!isControlled) setInternalPressed(next)
        onPressedChange?.(next)
        onClick?.(event)
      }}
      {...restProps}
    >
      {children}
    </View>
  )
}

export { Toggle, toggleVariants }
