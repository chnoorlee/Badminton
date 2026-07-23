import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

const FieldContext = React.createContext({
  disabled: false,
  invalid: false,
  orientation: "vertical" as "vertical" | "horizontal" | "responsive",
  hasContent: false,
})

function isTruthyAriaState(value: unknown) {
  return value !== undefined && value !== false && value !== "false"
}

function hasCheckedControl(node: React.ReactNode): boolean {
  let found = false

  const visit = (children: React.ReactNode) => {
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child) || found) return

      const props = child.props as {
        checked?: boolean
        "aria-checked"?: boolean | "true" | "false"
        children?: React.ReactNode
      }

      if (props.checked || isTruthyAriaState(props["aria-checked"])) {
        found = true
        return
      }

      if (props.children) {
        visit(props.children)
      }
    })
  }

  visit(node)
  return found
}

function FieldSet({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="field-set"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: ViewProps & { variant?: "legend" | "label" }) {
  return (
    <View
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-1.5 font-medium",
        variant === "label" ? "text-sm" : "text-base",
        className
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva(
  "group/field flex w-full gap-2",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal: "flex-row items-center",
        responsive: "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center [&>.sr-only]:w-auto",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

function Field({
  className,
  orientation,
  children,
  ...props
}: ViewProps & VariantProps<typeof fieldVariants>) {
  const resolvedOrientation = orientation ?? "vertical"
  const hasContent = React.useMemo(
    () =>
      React.Children.toArray(children).some(
        (child) => React.isValidElement(child) && child.type === FieldContent
      ),
    [children]
  )
  const disabled = isTruthyAriaState((props as { "aria-disabled"?: unknown })["aria-disabled"])
  const invalid = isTruthyAriaState((props as { "aria-invalid"?: unknown })["aria-invalid"])

  return (
    <FieldContext.Provider
      value={{
        disabled,
        invalid,
        orientation: resolvedOrientation,
        hasContent,
      }}
    >
      <View
        data-slot="field"
        data-orientation={resolvedOrientation}
        className={cn(
          fieldVariants({ orientation: resolvedOrientation }),
          invalid && "text-destructive",
          hasContent &&
            resolvedOrientation === "horizontal" &&
            "items-start [&>[role=checkbox],[role=radio]]:mt-px",
          hasContent &&
            resolvedOrientation === "responsive" &&
            "@md/field-group:items-start @md/field-group:[&>[role=checkbox],[role=radio]]:mt-px",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </FieldContext.Provider>
  )
}

function FieldContent({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-0.5 leading-snug",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Label>) {
  const { disabled } = React.useContext(FieldContext)
  const childArray = React.Children.toArray(children)
  const hasNestedField = childArray.some(
    (child) => React.isValidElement(child) && child.type === Field
  )
  const hasCheckedChild = hasCheckedControl(children)

  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug",
        disabled && "opacity-50",
        hasCheckedChild &&
          "border-primary/30 bg-primary/5 dark:border-primary/20 dark:bg-primary/10",
        hasNestedField && "w-full flex-col rounded-lg border",
        hasNestedField && "*:p-2.5",
        className
      )}
      {...props}
    >
      {children}
    </Label>
  )
}

function FieldTitle({ className, ...props }: ViewProps) {
  const { disabled, orientation } = React.useContext(FieldContext)
  return (
    <View
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm font-medium",
        disabled && "opacity-50",
        orientation !== "vertical" && "flex-auto",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: ViewProps) {
  const { orientation } = React.useContext(FieldContext)
  return (
    <View
      data-slot="field-description"
      className={cn(
        "text-left text-sm leading-normal font-normal text-muted-foreground",
        orientation === "horizontal" && "text-balance",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: ViewProps & {
  children?: React.ReactNode
}) {
  return (
    <View
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-sm",
        className
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children ? <View
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </View> : null}
    </View>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: ViewProps & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = React.useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <View className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <View key={index}>{error.message}</View>
        )}
      </View>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <View
      data-slot="field-error"
      className={cn("text-sm font-normal text-destructive", className)}
      {...props}
    >
      {content}
    </View>
  )
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
}
