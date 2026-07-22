import { Textarea as TaroTextarea, View } from "@tarojs/components"

import { cn } from "@/lib/utils"

function Textarea({
  className,
  style,
  ...props
}: React.ComponentPropsWithoutRef<typeof TaroTextarea>) {
  const disabled = !!(props as any).disabled
  const ariaInvalid = (props as any)["aria-invalid"]
  const invalid =
    ariaInvalid !== undefined &&
    ariaInvalid !== false &&
    ariaInvalid !== "false"

  return (
    <View
      data-slot="textarea"
      style={style}
      className={cn(
        "flex h-20 field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 md:text-sm dark:bg-input/30",
        disabled && "cursor-not-allowed bg-input/50 opacity-50 dark:bg-input/80",
        invalid && "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
        className
      )}
    >
      <TaroTextarea
        className="w-full flex-1 !h-full bg-transparent text-sm outline-none resize-none"
        {...props}
      />
    </View>
  )
}

export { Textarea }
