import * as React from "react"
import { View, Image, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

const AvatarContext = React.createContext<{
  size: "default" | "sm" | "lg"
  status: "loading" | "error" | "loaded"
  setStatus: React.Dispatch<React.SetStateAction<"loading" | "error" | "loaded">>
} | null>(null)

const AvatarGroupContext = React.createContext<{
  size: "default" | "sm" | "lg"
}>({
  size: "default",
})

type AvatarImageProps = React.ComponentPropsWithoutRef<typeof Image> & {
  alt?: string
}

function Avatar({
  className,
  size = "default",
  ...props
}: ViewProps & {
  size?: "default" | "sm" | "lg"
}) {
  const [status, setStatus] = React.useState<"loading" | "error" | "loaded">(
    "loading"
  )

  return (
    <AvatarContext.Provider value={{ size, status, setStatus }}>
      <View
        data-slot="avatar"
        data-size={size}
        className={cn(
          "group/avatar relative flex shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten",
          size === "lg" && "size-10",
          size === "sm" && "size-6",
          size === "default" && "size-8",
          className
        )}
        {...props}
      />
    </AvatarContext.Provider>
  )
}

function AvatarImage({
  className,
  src,
  alt,
  onLoad,
  onError,
  ...props
}: AvatarImageProps) {
  const context = React.useContext(AvatarContext)
  const setStatus = context?.setStatus

  React.useEffect(() => {
    setStatus?.(src ? "loading" : "error")
  }, [setStatus, src])

  return (
    <Image
      data-slot="avatar-image"
      src={src ?? ""}
      aria-label={alt}
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        context?.status !== "loaded" && "absolute opacity-0",
        className
      )}
      onLoad={(event) => {
        setStatus?.("loaded")
        onLoad?.(event)
      }}
      onError={(event) => {
        setStatus?.("error")
        onError?.(event)
      }}
      {...props}
    />
  )
}

function AvatarFallback({ className, ...props }: ViewProps) {
  const context = React.useContext(AvatarContext)

  if (context?.status === "loaded") return null

  return (
    <View
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground",
        context?.size === "sm" && "text-xs",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: ViewProps) {
  const context = React.useContext(AvatarContext)

  return (
    <View
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none",
        context?.size === "sm" && "size-2 [&>view]:hidden",
        context?.size === "default" && "size-2.5 [&>view]:size-2",
        context?.size === "lg" && "size-3 [&>view]:size-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: ViewProps) {
  const size = React.useMemo(() => {
    const childArray = React.Children.toArray(props.children)
    const avatarChild = childArray.find(
      (child) => React.isValidElement(child) && child.type === Avatar
    ) as React.ReactElement<{ size?: "default" | "sm" | "lg" }> | undefined

    return avatarChild?.props.size ?? "default"
  }, [props.children])

  return (
    <AvatarGroupContext.Provider value={{ size }}>
      <View
        data-slot="avatar-group"
        className={cn(
          "group/avatar-group flex -space-x-2 [&>*]:ring-2 [&>*]:ring-background",
          className
        )}
        {...props}
      />
    </AvatarGroupContext.Provider>
  )
}

function AvatarGroupCount({ className, ...props }: ViewProps) {
  const { size } = React.useContext(AvatarGroupContext)
  return (
    <View
      data-slot="avatar-group-count"
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background",
        size === "lg" && "size-10 [&>view]:size-5",
        size === "sm" && "size-6 [&>view]:size-3",
        size === "default" && "size-8 [&>view]:size-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
