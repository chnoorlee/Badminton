import * as React from "react"
import { View, Input as TaroInput, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"
import { Check, ChevronDown, X } from "lucide-taro"

type ComboboxOption = string
type ComboboxAnchorRef = React.RefObject<unknown> | React.MutableRefObject<unknown>
type ComboboxValueInput = string | string[]

function normalizeComboboxValue(value?: ComboboxValueInput) {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

const ComboboxContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
  value: string[]
  onValueChange: (value: string[]) => void
  search: string
  onSearchChange: (search: string) => void
  multiple?: boolean
  items?: readonly ComboboxOption[]
  filteredItems: readonly ComboboxOption[]
}>({
  open: false,
  onOpenChange: () => {},
  value: [],
  onValueChange: () => {},
  search: "",
  onSearchChange: () => {},
  filteredItems: [],
})

function Combobox({
  open: openProp,
  defaultOpen,
  onOpenChange,
  value: valueProp,
  defaultValue,
  onValueChange,
  multiple,
  autoHighlight,
  items,
  children,
  ...props
}: ViewProps & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  value?: ComboboxValueInput
  defaultValue?: ComboboxValueInput
  onValueChange?: (value: string[]) => void
  multiple?: boolean
  autoHighlight?: boolean
  items?: readonly ComboboxOption[]
}) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false)
  const [internalValue, setInternalValue] = React.useState<string[]>(
    normalizeComboboxValue(defaultValue)
  )
  const [search, setSearch] = React.useState("")
  const openControlled = openProp !== undefined
  const valueControlled = valueProp !== undefined
  const open = openControlled ? openProp : internalOpen
  const value = valueControlled ? normalizeComboboxValue(valueProp) : internalValue
  const filteredItems = React.useMemo(() => {
    if (!items) return []

    const keyword = search.trim().toLowerCase()
    if (!keyword) return items

    return items.filter((item) => item.toLowerCase().includes(keyword))
  }, [items, search])
  void autoHighlight

  return (
    <ComboboxContext.Provider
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
        search,
        onSearchChange: setSearch,
        multiple,
        items,
        filteredItems,
      }}
    >
      <View data-slot="combobox" {...props}>
        {children}
      </View>
    </ComboboxContext.Provider>
  )
}

type ComboboxValueProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode | ((values: string[]) => React.ReactNode)
}

function ComboboxValue({ className, children, ...props }: ComboboxValueProps) {
  const { value } = React.useContext(ComboboxContext)

  if (typeof children === "function") {
    return <>{children(value)}</>
  }

  return (
    <View data-slot="combobox-value" className={className} {...props}>
      {children ?? value.join(", ")}
    </View>
  )
}

function ComboboxTrigger({ className, children, ...props }: ViewProps) {
  const { onOpenChange, open } = React.useContext(ComboboxContext)
  return (
    <View
      data-slot="combobox-trigger"
      aria-expanded={open}
      className={cn("flex items-center justify-center", className)}
      onClick={() => onOpenChange(!open)}
      {...props}
    >
      {children}
      <ChevronDown className="pointer-events-none" size={16} />
    </View>
  )
}

function ComboboxClear({ className, ...props }: ViewProps) {
  const { onValueChange, onSearchChange } = React.useContext(ComboboxContext)
  return (
    <View
      data-slot="combobox-clear"
      className={cn("flex items-center justify-center", className)}
      onClick={() => {
        onValueChange([])
        onSearchChange("")
      }}
      {...props}
    >
      <X className="pointer-events-none" size={16} />
    </View>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  placeholder,
  "aria-invalid": ariaInvalid,
  ...props
}: Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  disabled?: boolean
  showTrigger?: boolean
  showClear?: boolean
  placeholder?: string
  "aria-invalid"?: boolean | "true" | "false"
}) {
  const { search, value, multiple, onSearchChange, onOpenChange } = React.useContext(ComboboxContext)
  const inputValue = !multiple && !search ? (value[0] ?? "") : search
  const hasClearableValue = search.length > 0 || value.length > 0

  return (
    <View
      data-slot="combobox-input"
      aria-invalid={ariaInvalid}
      className={cn(
        "flex h-8 w-auto items-center rounded-lg border border-input bg-transparent px-2.5 text-sm transition-colors outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        disabled && "pointer-events-none cursor-not-allowed bg-input/50 opacity-50 dark:bg-input/80",
        className
      )}
      {...props}
    >
      <TaroInput
        className="flex-1 bg-transparent text-sm outline-none"
        value={inputValue}
        placeholder={placeholder}
        disabled={disabled}
        onInput={(e) => {
          onSearchChange(e.detail.value)
          onOpenChange(true)
        }}
        onFocus={() => onOpenChange(true)}
      />
      {showClear && hasClearableValue
        ? <ComboboxClear />
        : showTrigger && <ComboboxTrigger />}
      {children}
    </View>
  )
}

function ComboboxContent({
  className,
  children,
  anchor,
  ...props
}: ViewProps & { anchor?: ComboboxAnchorRef }) {
  const { open, onOpenChange } = React.useContext(ComboboxContext)
  void anchor
  if (!open) return null

  return (
    <>
      <View className="fixed inset-0 z-40" onClick={() => onOpenChange(false)} />
      <View
        data-slot="combobox-content"
        className={cn(
          "group/combobox-content relative z-50 max-h-96 overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </>
  )
}

type ComboboxListProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode | ((item: ComboboxOption) => React.ReactNode)
}

function ComboboxList({
  className,
  children,
  ...props
}: ComboboxListProps) {
  const { items, filteredItems } = React.useContext(ComboboxContext)
  const content =
    typeof children === "function"
      ? items
        ? filteredItems.map((item) => (
            <React.Fragment key={item}>{children(item)}</React.Fragment>
          ))
        : null
      : children

  return (
    <View
      data-slot="combobox-list"
      className={cn("max-h-72 overflow-y-auto overscroll-contain p-1", className)}
      {...props}
    >
      {content}
    </View>
  )
}

function ComboboxItem({
  className,
  children,
  value: itemValue,
  ...props
}: ViewProps & { value: string }) {
  const { value, onValueChange, onSearchChange, multiple, onOpenChange } = React.useContext(ComboboxContext)
  const isSelected = value.includes(itemValue)

  return (
    <View
      data-slot="combobox-item"
      data-selected={isSelected || undefined}
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none active:bg-accent active:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        isSelected && "bg-accent text-accent-foreground",
        className
      )}
      onClick={() => {
        if (multiple) {
          const next = isSelected
            ? value.filter((v) => v !== itemValue)
            : [...value, itemValue]
          onValueChange(next)
        } else {
          onValueChange([itemValue])
          onSearchChange("")
          onOpenChange(false)
        }
      }}
      {...props}
    >
      {children}
      <View className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        {isSelected ? <Check className="pointer-events-none" /> : null}
      </View>
    </View>
  )
}

function ComboboxGroup({ className, ...props }: ViewProps) {
  return <View data-slot="combobox-group" className={cn(className)} {...props} />
}

function ComboboxLabel({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="combobox-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ViewProps) {
  return <View data-slot="combobox-collection" {...props} />
}

function ComboboxEmpty({ className, ...props }: ViewProps) {
  const { items, filteredItems } = React.useContext(ComboboxContext)
  if (items && filteredItems.length > 0) return null

  return (
    <View
      data-slot="combobox-empty"
      className={cn(
        "flex w-full justify-center py-2 text-center text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

const ComboboxChips = React.forwardRef<unknown, ViewProps>(function ComboboxChips(
  { className, ...props },
  ref
) {
  const { onOpenChange } = React.useContext(ComboboxContext)

  return (
    <View
      ref={ref}
      data-slot="combobox-chips"
      className={cn(
        "relative z-50 flex min-h-8 flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent bg-clip-padding px-2.5 py-1 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        className
      )}
      onClick={() => onOpenChange(true)}
      {...props}
    />
  )
})

function ComboboxChip({
  className,
  children,
  value: chipValue,
  showRemove = true,
  ...props
}: ViewProps & {
  value?: string
  showRemove?: boolean
}) {
  const { value, onValueChange } = React.useContext(ComboboxContext)
  const resolvedChipValue =
    chipValue ??
    (typeof children === "string" || typeof children === "number"
      ? String(children)
      : undefined)

  return (
    <View
      data-slot="combobox-chip"
      className={cn(
        "flex h-5 w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground",
        className
      )}
      {...props}
    >
      {children}
      {showRemove ? <View
          data-slot="combobox-chip-remove"
          className="-ml-1 flex size-4 shrink-0 items-center justify-center opacity-50"
          onClick={(e) => {
            e.stopPropagation?.()
            if (resolvedChipValue) {
              onValueChange(value.filter((v) => v !== resolvedChipValue))
            }
          }}
        >
          <X className="pointer-events-none" size={16} />
        </View> : null}
    </View>
  )
}

function ComboboxChipsInput({
  className,
  placeholder,
  disabled,
  ...props
}: ViewProps & { placeholder?: string; disabled?: boolean }) {
  const { search, onSearchChange, onOpenChange } = React.useContext(ComboboxContext)
  return (
    <TaroInput
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none", className)}
      value={search}
      placeholder={placeholder}
      disabled={disabled}
      onInput={(e) => {
        onSearchChange(e.detail.value)
        onOpenChange(true)
      }}
      onFocus={() => onOpenChange(true)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<unknown>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
