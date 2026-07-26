import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { ChevronDown, ChevronUp } from "lucide-taro"

const AccordionContext = React.createContext<{
  value: string[]
  toggle: (val: string) => void
  disabled: boolean
}>({ value: [], toggle: () => {}, disabled: false })

function Accordion({
  className,
  type = "single",
  value: valueProp,
  defaultValue,
  onValueChange,
  children,
  disabled = false,
  multiple = false,
  ...props
}: ViewProps & {
  type?: "single" | "multiple"
  value?: string | string[]
  defaultValue?: string | string[]
  disabled?: boolean
  multiple?: boolean
  onValueChange?: (value: string | string[]) => void
}) {
  const [internal, setInternal] = React.useState<string[]>(
    defaultValue
      ? Array.isArray(defaultValue)
        ? defaultValue
        : [defaultValue]
      : []
  )
  const controlled = valueProp !== undefined
  const current = React.useMemo(
    () =>
      controlled
        ? Array.isArray(valueProp)
          ? valueProp
          : [valueProp]
        : internal,
    [controlled, valueProp, internal]
  )

  const isMultiple = multiple || type === "multiple"

  const toggle = React.useCallback(
    (val: string) => {
      if (disabled) return
      let next: string[]
      if (isMultiple) {
        next = current.includes(val)
          ? current.filter((v) => v !== val)
          : [...current, val]
      } else {
        next = current.includes(val) ? [] : [val]
      }
      if (!controlled) setInternal(next)
      onValueChange?.(isMultiple ? next : next[0] ?? "")
    },
    [current, isMultiple, controlled, onValueChange, disabled]
  )

  return (
    <AccordionContext.Provider value={{ value: current, toggle, disabled }}>
      <View
        data-slot="accordion"
        className={cn("flex w-full flex-col", className)}
        {...props}
      >
        {children}
      </View>
    </AccordionContext.Provider>
  )
}

const AccordionItemContext = React.createContext<{
  value: string
  disabled: boolean
}>({ value: "", disabled: false })

function AccordionItem({
  className,
  value,
  children,
  disabled = false,
  ...props
}: ViewProps & { value: string, disabled?: boolean }) {
  const itemContext = React.useMemo(() => ({ value, disabled }), [value, disabled])
  return (
    <AccordionItemContext.Provider value={itemContext}>
      <View
        data-slot="accordion-item"
        className={cn("not-last:border-b", className)}
        {...props}
      >
        {children}
      </View>
    </AccordionItemContext.Provider>
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: ViewProps) {
  const { value, toggle, disabled: accordionDisabled } = React.useContext(AccordionContext)
  const { value: itemValue, disabled: itemDisabled } = React.useContext(AccordionItemContext)
  const isOpen = value.includes(itemValue)
  const isDisabled = accordionDisabled || itemDisabled

  return (
    <View className="flex">
      <View
        data-slot="accordion-trigger"
        aria-expanded={isOpen}
        aria-disabled={isDisabled}
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className
        )}
        onClick={() => { if (!isDisabled) toggle(itemValue) }}
        {...props}
      >
        {children}
        {isOpen ? (
          <ChevronUp
            data-slot="accordion-trigger-icon"
            className="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground"
          />
        ) : (
          <ChevronDown
            data-slot="accordion-trigger-icon"
            className="pointer-events-none ml-auto size-4 shrink-0 text-muted-foreground"
          />
        )}
      </View>
    </View>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: ViewProps) {
  const { value } = React.useContext(AccordionContext)
  const { value: itemValue } = React.useContext(AccordionItemContext)
  const isOpen = value.includes(itemValue)

  if (!isOpen) return null

  return (
    <View
      data-slot="accordion-content"
      className="overflow-hidden text-sm"
      {...props}
    >
      <View
        className={cn(
          "pt-0 pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </View>
    </View>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
