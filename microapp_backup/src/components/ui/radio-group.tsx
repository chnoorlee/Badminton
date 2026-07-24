import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

const RadioGroupContext = React.createContext<{
  value?: string
  onValueChange?: (value: string) => void
}>({})

function RadioGroup({
  className,
  value: valueProp,
  defaultValue,
  onValueChange,
  children,
  ...props
}: ViewProps & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}) {
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : internal

  return (
    <RadioGroupContext.Provider
      value={{
        value,
        onValueChange: (v) => {
          if (!controlled) setInternal(v)
          onValueChange?.(v)
        },
      }}
    >
      <View
        data-slot="radio-group"
        className={cn("grid w-full gap-2", className)}
        {...props}
      >
        {children}
      </View>
    </RadioGroupContext.Provider>
  )
}

function RadioGroupItem({
  className,
  value,
  disabled,
  ...props
}: ViewProps & { value: string; disabled?: boolean }) {
  const ctx = React.useContext(RadioGroupContext)
  const checked = ctx.value === value

  return (
    <View
      data-slot="radio-group-item"
      data-checked={checked || undefined}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-input outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        checked && "border-primary bg-primary text-primary-foreground dark:bg-primary",
        className
      )}
      onClick={() => {
        if (disabled) return
        ctx.onValueChange?.(value)
      }}
      {...props}
    >
      {checked ? <View
          data-slot="radio-group-indicator"
          className="flex size-4 items-center justify-center"
        >
          <View className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground" />
        </View> : null}
    </View>
  )
}

export { RadioGroup, RadioGroupItem }
