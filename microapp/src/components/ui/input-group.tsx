import * as React from "react"
import { Input as TaroInput, Textarea as TaroTextarea, View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type InputGroupAlign = "inline-start" | "inline-end" | "block-start" | "block-end"

type InputGroupState = {
  disabled: boolean
  invalid: boolean
  hasInlineStartAddon: boolean
  hasInlineEndAddon: boolean
  hasBlockStartAddon: boolean
  hasBlockEndAddon: boolean
  isMultiline: boolean
}

const inputGroupContext = React.createContext<InputGroupState>({
  disabled: false,
  invalid: false,
  hasInlineStartAddon: false,
  hasInlineEndAddon: false,
  hasBlockStartAddon: false,
  hasBlockEndAddon: false,
  isMultiline: false,
})

function isAriaStateEnabled(value: unknown) {
  return value !== undefined && value !== false && value !== "false"
}

function collectInputGroupState(children: React.ReactNode): InputGroupState {
  const state: InputGroupState = {
    disabled: false,
    invalid: false,
    hasInlineStartAddon: false,
    hasInlineEndAddon: false,
    hasBlockStartAddon: false,
    hasBlockEndAddon: false,
    isMultiline: false,
  }

  const visit = (node: React.ReactNode) => {
    React.Children.forEach(node, (child) => {
      if (!React.isValidElement(child)) return

      const props = child.props as {
        align?: InputGroupAlign
        disabled?: boolean
        children?: React.ReactNode
        "aria-invalid"?: boolean | "true" | "false"
      }

      if (props.disabled) state.disabled = true
      if (isAriaStateEnabled(props["aria-invalid"])) state.invalid = true

      if (child.type === InputGroupAddon) {
        switch (props.align) {
          case "inline-end":
            state.hasInlineEndAddon = true
            break
          case "block-start":
            state.hasBlockStartAddon = true
            break
          case "block-end":
            state.hasBlockEndAddon = true
            break
          case "inline-start":
          default:
            state.hasInlineStartAddon = true
            break
        }
      }

      if (child.type === InputGroupTextarea) {
        state.isMultiline = true
      }

      if (props.children) {
        visit(props.children)
      }
    })
  }

  visit(children)

  return state
}

function InputGroup({ className, children, ...props }: ViewProps) {
  const groupState = React.useMemo(
    () => collectInputGroupState(children),
    [children]
  )
  const isVertical =
    groupState.hasBlockStartAddon ||
    groupState.hasBlockEndAddon ||
    groupState.isMultiline

  return (
    <inputGroupContext.Provider value={groupState}>
      <View
        className={cn(
          "relative flex w-full min-w-0 rounded-lg border border-input bg-transparent transition-colors outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
          isVertical ? "h-auto flex-col" : "h-8 items-center",
          groupState.disabled &&
            "bg-input/50 opacity-50 dark:bg-input/80",
          groupState.invalid &&
            "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </inputGroupContext.Provider>
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-2",
        "inline-end": "order-last pr-2",
        "block-start": "order-first w-full justify-start px-2.5 pt-2 pb-2",
        "block-end": "order-last w-full justify-start px-2.5 pt-2 pb-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: ViewProps & VariantProps<typeof inputGroupAddonVariants>) {
  const groupState = React.useContext(inputGroupContext)

  return (
    <View
      className={cn(
        inputGroupAddonVariants({ align }),
        groupState.disabled && "opacity-50",
        className
      )}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <Button
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: ViewProps) {
  return (
    <View
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TaroInput>) {
  const groupState = React.useContext(inputGroupContext)
  const horizontalPadding =
    groupState.hasInlineStartAddon || groupState.hasInlineEndAddon
      ? "px-1.5"
      : "px-2.5"

  return (
    <View
      className={cn(
        "flex min-w-0 flex-1 items-center py-2",
        groupState.isMultiline ? "w-full" : "h-full",
        horizontalPadding
      )}
    >
      <TaroInput
        className={cn(
          "w-full flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        {...props}
      />
    </View>
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TaroTextarea>) {
  return (
    <TaroTextarea
      className={cn(
        "min-h-16 w-full flex-1 resize-none border-0 bg-transparent px-2.5 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}
