import * as React from "react"
import { View, Input as TaroInput, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Minus } from "lucide-taro"

type InputOTPProps = ViewProps & {
  maxLength: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  disabled?: boolean
  autoFocus?: boolean
}

function InputOTP({
  className,
  maxLength,
  value: valueProp,
  defaultValue,
  onChange,
  disabled,
  autoFocus,
  children,
  ...props
}: InputOTPProps) {
  const [internal, setInternal] = React.useState(() =>
    (defaultValue ?? "").slice(0, maxLength)
  )
  const [isFocused, setIsFocused] = React.useState(false)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : internal

  const handleInput = (e: { detail: { value: string } }) => {
    const newValue = e.detail.value.slice(0, maxLength)
    if (!controlled) setInternal(newValue)
    onChange?.(newValue)
  }

  return (
    <View
      data-slot="input-otp"
      className={cn("relative flex items-center", disabled && "opacity-50", className)}
      {...props}
    >
      <TaroInput
        className="z-10"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          zIndex: 10,
          backgroundColor: "transparent",
          borderWidth: 0,
          padding: 0,
          margin: 0,
          outline: "none",
          color: "transparent",
          caretColor: "transparent",
        }}
        type="number"
        maxlength={maxLength}
        value={value}
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        disabled={disabled}
        focus={autoFocus}
      />
      <InputOTPContext.Provider value={{ value, maxLength, isFocused }}>
        {children}
      </InputOTPContext.Provider>
    </View>
  )
}

const InputOTPContext = React.createContext<{
  value: string
  maxLength: number
  isFocused: boolean
}>({ value: "", maxLength: 6, isFocused: false })

function InputOTPGroup({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="input-otp-group"
      className={cn("flex items-center rounded-lg", className)}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  "aria-invalid": ariaInvalid,
  ...props
}: ViewProps & {
  index: number
  "aria-invalid"?: boolean | "true" | "false"
}) {
  const { value, isFocused } = React.useContext(InputOTPContext)
  const char = value[index] ?? ""
  const isActive = isFocused && value.length === index

  return (
    <View
      data-slot="input-otp-slot"
      data-active={isActive || undefined}
      aria-invalid={ariaInvalid}
      className={cn(
        "relative flex size-8 items-center justify-center border-y border-r border-input text-sm transition-all first:rounded-l-lg first:border-l last:rounded-r-lg aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        isActive && "z-10 border-ring ring-3 ring-ring/50",
        className
      )}
      {...props}
    >
      {char}
      {isActive ? <View className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <View className="h-4 w-px animate-pulse bg-foreground" />
        </View> : null}
    </View>
  )
}

function InputOTPSeparator({ ...props }: ViewProps) {
  return (
    <View
      data-slot="input-otp-separator"
      className="flex items-center [&_svg:not([class*='size-'])]:size-4"
      {...props}
    >
      <Minus />
    </View>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
