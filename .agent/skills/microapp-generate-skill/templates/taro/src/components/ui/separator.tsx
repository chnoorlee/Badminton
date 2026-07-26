import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: ViewProps & { orientation?: "horizontal" | "vertical" }) {
  return (
    <View
      data-slot="separator"
      data-orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" && "h-px w-full",
        orientation === "vertical" && "w-px self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
