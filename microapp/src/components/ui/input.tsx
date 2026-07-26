import { Input as TaroInput, View } from "@tarojs/components"

import { cn } from "@/lib/utils"

function Input({
  className,
  type,
  disabled = false,
  "aria-invalid": ariaInvalid,
  style,
  ...props
}: React.ComponentPropsWithoutRef<typeof TaroInput> & {
  "aria-invalid"?: boolean | "true" | "false"
}) {
  return (
    <View
      data-slot="input"
      aria-invalid={ariaInvalid}
      style={style}
      className={cn(
        "flex h-12 w-full min-w-0 items-center rounded-xl border border-input bg-card/80 px-3.5 text-base shadow-sm transition-colors outline-none placeholder:text-muted-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
        disabled && "pointer-events-none cursor-not-allowed opacity-50",
        className
      )}
    >
      <TaroInput
        type={type}
        disabled={disabled}
        className="w-full flex-1 text-sm outline-none"
        {...props}
        style={{ backgroundColor: 'transparent', padding: 0, borderRadius: 0, height: 'auto' }}
      />
    </View>
  )
}

export { Input }
