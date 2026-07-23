import { View, type ViewProps } from "@tarojs/components"
import { cn } from "@/lib/utils"
import { Loader } from "lucide-taro"

function Spinner({ className, ...props }: ViewProps) {
  return (
    <View data-slot="spinner" className={cn("inline-flex items-center justify-center", className)} {...props}>
      <Loader className="size-4 animate-spin" />
    </View>
  )
}

export { Spinner }
