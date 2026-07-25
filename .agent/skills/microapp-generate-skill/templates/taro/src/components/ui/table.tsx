import type { CSSProperties } from "react"
import { View, type ViewProps } from "@tarojs/components"

import { cn } from "@/lib/utils"

type TableCellProps = ViewProps & {
  colSpan?: number
}

function getColSpanStyle(
  colSpan: number | undefined,
  className: ViewProps["className"],
  style: ViewProps["style"]
) {
  if (
    colSpan == null ||
    typeof className === "string" && /(^|\s)w-/.test(className) ||
    style == null
  ) {
    return style
  }

  if (typeof style === "string") {
    return `flex-grow: ${colSpan}; ${style}`
  }

  if (typeof style === "object" && !Array.isArray(style)) {
    return {
      ...(style as CSSProperties),
      flexGrow: colSpan,
    }
  }

  return style
}

function Table({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <View
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </View>
  )
}

function TableHeader({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="table-header"
      className={cn("[&>*]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="table-body"
      className={cn("[&>*:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&>*:last-child]:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="table-row"
      className={cn(
        "flex border-b transition-colors hover:bg-muted/50 aria-selected:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: TableCellProps) {
  return (
    <View
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground flex flex-1 basis-0 min-w-0 items-center justify-start",
        typeof className === "string" && /(^|\s)text-right(\s|$)/.test(className)
          ? "justify-end"
          : null,
        typeof className === "string" && /(^|\s)w-/.test(className)
          ? "flex-none basis-auto"
          : null,
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, colSpan, style, ...props }: TableCellProps) {
  return (
    <View
      data-slot="table-cell"
      style={getColSpanStyle(colSpan, className, style)}
      className={cn(
        "p-2 align-middle whitespace-nowrap flex flex-1 basis-0 min-w-0 items-center justify-start",
        typeof className === "string" && /(^|\s)text-right(\s|$)/.test(className)
          ? "justify-end"
          : null,
        typeof className === "string" && /(^|\s)w-/.test(className)
          ? "flex-none basis-auto"
          : null,
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: ViewProps) {
  return (
    <View
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
