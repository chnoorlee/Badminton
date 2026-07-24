import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
