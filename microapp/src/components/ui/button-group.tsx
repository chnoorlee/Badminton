import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const buttonGroupVariants = cva(
  "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal: "",
        vertical: "flex-col",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  children,
  ...props
}: ViewProps & VariantProps<typeof buttonGroupVariants>) {
  const resolvedOrientation = orientation ?? "horizontal"
  const validChildren = React.Children.toArray(children).filter(React.isValidElement)
  const lastIndex = validChildren.length - 1

  return (
    <View
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child

        const index = validChildren.findIndex((item) => item === child)
        if (index === -1) return child

        const positionClassName =
          resolvedOrientation === "vertical"
            ? cn(
                index < lastIndex && "rounded-b-none",
                index > 0 && "rounded-t-none border-t-0"
              )
            : cn(
                index < lastIndex && "rounded-r-none",
                index > 0 && "rounded-l-none border-l-0"
              )

        return React.cloneElement(
          child as React.ReactElement<{ className?: string }>,
          {
            className: cn((child.props as { className?: string }).className, positionClassName),
          }
        )
      })}
    </View>
  )
}

function ButtonGroupText({
  asChild = false,
  className,
  children,
  ...props
}: Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  asChild?: boolean
}) {
  const textClassName = cn(
    "flex items-center gap-2 rounded-lg border bg-muted px-2.5 text-sm font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
    className
  )

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, any>>

    return React.cloneElement(child, {
      ...props,
      "data-slot": "button-group-text",
      className: cn(textClassName, child.props.className),
    })
  }

  return (
    <View
      data-slot="button-group-text"
      className={textClassName}
      {...props}
    >
      {children}
    </View>
  )
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-input",
        orientation === "horizontal" && "mx-px w-auto",
        orientation === "vertical" && "my-px h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
