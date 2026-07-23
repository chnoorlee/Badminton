import { Label as TaroLabel } from "@tarojs/components"

import { cn } from "@/lib/utils"

function Label({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TaroLabel>) {
  return (
    <TaroLabel
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
