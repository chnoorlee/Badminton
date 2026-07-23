import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Check } from "lucide-taro"

function Checkbox({
  className,
  checked: checkedProp,
  defaultChecked,
  onCheckedChange,
  disabled,
  ...props
}: ViewProps & {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
}) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false)
  const isControlled = checkedProp !== undefined
  const checked = isControlled ? checkedProp : internalChecked

  return (
    <View
      data-slot="checkbox"
      data-checked={checked || undefined}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        checked && "border-primary bg-primary text-primary-foreground dark:bg-primary",
        className
      )}
      onClick={() => {
        if (disabled) return
        const next = !checked
        if (!isControlled) setInternalChecked(next)
        onCheckedChange?.(next)
      }}
      {...props}
    >
      {checked ? <Check color="#fff" size={12} strokeWidth={3} className="text-current" /> : null}
    </View>
  )
}

export { Checkbox }
