import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

function AspectRatio({
  ratio,
  className,
  style,
  ...props
}: ViewProps & { ratio: number }) {
  return (
    <View
      data-slot="aspect-ratio"
      style={
        {
          "--ratio": ratio,
        } as React.CSSProperties
      }
      className={cn("relative aspect-(--ratio)", className)}
      {...props}
    />
  )
}

export { AspectRatio }
