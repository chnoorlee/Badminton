import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

type ProgressContextValue = {
  formattedValue: string | null
  percentage: number
  value: number | null
}

type ProgressValueRender = (formattedValue: string | null, value: number | null) => React.ReactNode

type ProgressValueProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode | ProgressValueRender
}

const ProgressContext = React.createContext<ProgressContextValue | null>(null)

function getProgressPercentage(value = 0, max = 100) {
  const safeMax = max > 0 ? max : 100
  const percentage = (value / safeMax) * 100
  return Math.min(100, Math.max(0, percentage))
}

/**
 * Progress — context 提供者 + 布局容器。
 *
 * 不自动渲染 ProgressTrack，避免使用者在 children 中传入 ProgressTrack 时出现双轨道。
 * 无 children 时自动渲染默认 ProgressTrack + ProgressIndicator 作为兜底。
 *
 * 用法示例：
 *   // 极简（无 children，自动渲染默认轨道）
 *   <Progress value={60} />
 *
 *   // 带标签（显式传入 ProgressTrack）
 *   <Progress value={60}>
 *     <ProgressLabel>加载中</ProgressLabel>
 *     <ProgressValue />
 *     <ProgressTrack>
 *       <ProgressIndicator />
 *     </ProgressTrack>
 *   </Progress>
 *
 *   // 自定义颜色
 *   <Progress value={60}>
 *     <ProgressTrack className="bg-violet-100">
 *       <ProgressIndicator className="bg-violet-500" />
 *     </ProgressTrack>
 *   </Progress>
 */
function Progress({
  className,
  children,
  value,
  max = 100,
  ...props
}: ViewProps & {
  value?: number | null
  max?: number
}) {
  const percentage = getProgressPercentage(value ?? 0, max)
  const formattedValue = value == null ? null : `${Math.round(percentage)}%`

  return (
    <ProgressContext.Provider value={{ formattedValue, percentage, value: value ?? null }}>
      <View
        data-slot="progress"
        className={cn("flex flex-wrap gap-3", className)}
        {...props}
      >
        {children ?? (
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        )}
      </View>
    </ProgressContext.Provider>
  )
}

function ProgressTrack({ className, ...props }: ViewProps) {
  return (
    <View
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

/**
 * ProgressIndicator — 自动从 ProgressContext 读取百分比，无需手动传 style={{ width }}。
 * 若外部显式传入 style.width，则以外部值为准。
 */
function ProgressIndicator({
  className,
  style,
  ...props
}: ViewProps) {
  const ctx = React.useContext(ProgressContext)
  const width = (style as React.CSSProperties | undefined)?.width ?? (ctx ? `${ctx.percentage}%` : "0%")

  return (
    <View
      data-slot="progress-indicator"
      className={cn("h-full bg-primary transition-all", className)}
      style={{ ...(style as object), width }}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ViewProps) {
  return (
    <View
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, children, ...props }: ProgressValueProps) {
  const context = React.useContext(ProgressContext)
  const content = typeof children === "function"
    ? children(context?.formattedValue ?? "indeterminate", context?.value ?? null)
    : React.Children.count(children) > 0
      ? children
      : context?.formattedValue ?? null

  return (
    <View
      className={cn(
        "ml-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    >
      {content}
    </View>
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
