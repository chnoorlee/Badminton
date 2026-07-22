import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

type SwitchProps = ViewProps & {
  size?: "sm" | "default"
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
}

const SWITCH_SIZE_STYLES = {
  sm: {
    track: "h-3.5 w-6",
    thumb: "size-3",
    translateChecked: "translate-x-2.5",
  },
  default: {
    track: "h-[1.15rem] w-8",
    thumb: "size-4",
    translateChecked: "translate-x-3.5",
  },
} as const

function Switch({
  className,
  size = "default",
  checked: checkedProp,
  defaultChecked,
  onCheckedChange,
  disabled,
  ...props
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false)
  const isControlled = checkedProp !== undefined
  const currentChecked = isControlled ? checkedProp : internalChecked
  const sizeStyles = SWITCH_SIZE_STYLES[size]

  return (
    <View
      data-slot="switch"
      data-size={size}
      data-checked={currentChecked ? "true" : undefined}
      data-unchecked={!currentChecked ? "true" : undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        sizeStyles.track,
        currentChecked ? "bg-primary" : "bg-input",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      onClick={(event) => {
        if (disabled) return
        event.stopPropagation()
        const next = !currentChecked
        if (!isControlled) setInternalChecked(next)
        onCheckedChange?.(next)
      }}
      {...props}
    >
      <View
        data-slot="switch-thumb"
        data-checked={currentChecked ? "true" : undefined}
        data-unchecked={!currentChecked ? "true" : undefined}
        className={cn(
          "pointer-events-none block rounded-full bg-background ring-0 transition-transform",
          sizeStyles.thumb,
          currentChecked ? sizeStyles.translateChecked : "translate-x-0",
          currentChecked ? "dark:bg-primary-foreground" : "dark:bg-foreground"
        )}
      />
    </View>
  )
}

export { Switch }
