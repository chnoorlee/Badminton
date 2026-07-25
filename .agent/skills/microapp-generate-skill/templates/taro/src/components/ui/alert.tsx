import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const AlertContext = React.createContext({
  hasAction: false,
  hasMedia: false,
  variant: "default" as "default" | "destructive",
})

const alertVariants = cva(
  // Taro doesn't render `svg` icons in most cases. Only switch to the icon+content
  // two-column layout when the first child is an Image-like element.
  "group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-left text-sm has-[>image]:grid-cols-[auto_1fr] has-[>image]:gap-x-2 has-[>taro-image-core]:grid-cols-[auto_1fr] has-[>taro-image-core]:gap-x-2 has-[>img]:grid-cols-[auto_1fr] has-[>img]:gap-x-2 [&>image]:row-span-2 [&>image]:translate-y-0.5 [&>taro-image-core]:row-span-2 [&>taro-image-core]:translate-y-0.5 [&>img]:row-span-2 [&>img]:translate-y-0.5",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive: "bg-card text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  children,
  ...props
}: ViewProps & VariantProps<typeof alertVariants>) {
  const resolvedVariant = variant ?? "default"
  const childArray = React.Children.toArray(children)
  const hasAction = childArray.some(
    (child) => React.isValidElement(child) && child.type === AlertAction
  )
  const hasMedia = childArray.some((child) => {
    if (!React.isValidElement(child)) return false
    const childType = typeof child.type === "string" ? child.type : ""
    return childType === "image" || childType === "img" || childType === "taro-image-core"
  })

  return (
    <AlertContext.Provider value={{ hasAction, hasMedia, variant: resolvedVariant }}>
      <View
        data-slot="alert"
        className={cn(
          alertVariants({ variant: resolvedVariant }),
          hasAction && "relative pr-18",
          hasMedia && "grid-cols-[auto_1fr] gap-x-2",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </AlertContext.Provider>
  )
}

function AlertTitle({ className, ...props }: ViewProps) {
  const { hasMedia } = React.useContext(AlertContext)
  return (
    <View
      data-slot="alert-title"
      className={cn(
        "font-medium [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        hasMedia && "col-start-2",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: ViewProps) {
  const { variant } = React.useContext(AlertContext)
  return (
    <View
      data-slot="alert-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        variant === "destructive" && "text-destructive/90",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="alert-action"
      className={cn("absolute top-2 right-2", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
