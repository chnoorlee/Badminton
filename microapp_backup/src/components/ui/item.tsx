import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

const ItemContext = React.createContext<{
  size: "default" | "sm" | "xs"
  hasDescription: boolean
}>({
  size: "default",
  hasDescription: false,
})

function ItemGroup({ className, children, ...props }: ViewProps) {
  const childArray = React.Children.toArray(children)
  const groupSize =
    childArray.find(
      (child) => React.isValidElement(child) && child.type === Item
    ) as React.ReactElement<{ size?: "default" | "sm" | "xs" }> | undefined

  return (
    <View
      data-slot="item-group"
      className={cn(
        "group/item-group flex w-full flex-col",
        groupSize?.props.size === "xs"
          ? "gap-2"
          : groupSize?.props.size === "sm"
            ? "gap-2.5"
            : "gap-4",
        className
      )}
      {...props}
    >
      {children}
    </View>
  )
}

function ItemSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={cn("my-2", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  "group/item flex w-full flex-wrap items-center rounded-lg border text-sm transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors [a]:hover:bg-muted",
  {
    variants: {
      variant: {
        default: "border-transparent",
        outline: "border-border",
        muted: "border-transparent bg-muted/50",
      },
      size: {
        default: "gap-2.5 px-3 py-2.5",
        sm: "gap-2.5 px-3 py-2.5",
        xs: "gap-2 px-2.5 py-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Item({
  className,
  variant = "default",
  size,
  children,
  ...props
}: ViewProps & VariantProps<typeof itemVariants>) {
  const resolvedSize = size ?? "default"
  const hasDescription = React.useMemo(
    () =>
      React.Children.toArray(children).some(
        (child) => React.isValidElement(child) && child.type === ItemDescription
      ),
    [children]
  )

  return (
    <ItemContext.Provider value={{ size: resolvedSize, hasDescription }}>
      <View
        data-slot="item"
        className={cn(itemVariants({ variant, size: resolvedSize, className }))}
        {...props}
      >
        {children}
      </View>
    </ItemContext.Provider>
  )
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image: "size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: ViewProps & VariantProps<typeof itemMediaVariants>) {
  const { size, hasDescription } = React.useContext(ItemContext)
  return (
    <View
      data-slot="item-media"
      data-variant={variant}
      className={cn(
        itemMediaVariants({ variant }),
        hasDescription && "translate-y-0.5 self-start",
        variant === "image" && size === "sm" && "size-8",
        variant === "image" && size === "xs" && "size-6",
        className
      )}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: ViewProps) {
  const { size } = React.useContext(ItemContext)
  return (
    <View
      data-slot="item-content"
      className={cn(
        "flex flex-1 flex-col",
        size === "xs" ? "gap-0" : "gap-1",
        className
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="item-title"
      className={cn(
        "line-clamp-1 flex w-fit items-center gap-2 text-sm leading-snug font-medium underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: ViewProps) {
  const { size } = React.useContext(ItemContext)
  return (
    <View
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-left text-sm leading-normal font-normal text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        size === "xs" && "text-xs",
        className
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="item-actions"
      className={cn("flex items-center gap-2", className)}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-2",
        className
      )}
      {...props}
    />
  )
}

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}
