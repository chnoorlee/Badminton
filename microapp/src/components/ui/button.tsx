import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { collectDataIconState } from "@/components/ui/helpers"

type ButtonVariant = VariantProps<typeof buttonVariants>["variant"]

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[transform,opacity,background-color,color,box-shadow] duration-150 ease-out outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:scale-[0.98] active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-8 gap-1.5 px-2.5",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5",
        icon: "size-8",
        "icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-[min(var(--radius-md),12px)]",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function getButtonHoverClass(variant: ButtonVariant) {
  switch (variant) {
    case "outline":
      return "scale-[0.98] bg-muted/90 text-foreground"
    case "secondary":
      return "scale-[0.98] opacity-85"
    case "ghost":
      return "scale-[0.98] bg-muted/80 text-foreground"
    case "destructive":
      return "scale-[0.98] bg-destructive/20 text-destructive dark:bg-destructive/30"
    case "link":
      return "opacity-70"
    case "default":
    default:
      return "scale-[0.98] opacity-88"
  }
}

function Button({
  className,
  variant = "default",
  size = "default",
  disabled = false,
  onClick,
  ...props
}: ViewProps & VariantProps<typeof buttonVariants> & { disabled?: boolean }) {
  const { hasInlineStartIcon, hasInlineEndIcon } = React.useMemo(
    () => collectDataIconState(props.children),
    [props.children]
  )

  return (
    <View
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size }),
        hasInlineStartIcon && (size === "xs" || size === "sm" ? "pl-1.5" : "pl-2"),
        hasInlineEndIcon && (size === "xs" || size === "sm" ? "pr-1.5" : "pr-2"),
        disabled && "pointer-events-none opacity-50",
        className
      )}
      hoverClass={disabled ? "none" : getButtonHoverClass(variant)}
      hoverStartTime={20}
      hoverStayTime={90}
      onClick={disabled ? undefined : onClick}
      {...props}
    />
  )
}

export { Button, buttonVariants }
