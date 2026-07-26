import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { collectDataIconState } from "@/components/ui/helpers"

type ButtonVariant = VariantProps<typeof buttonVariants>["variant"]

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[transform,opacity,background-color,color,box-shadow] duration-150 ease-out outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 active:not-aria-[haspopup]:scale-[0.98] active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_10px_24px_rgba(185,244,74,0.14)] [a]:hover:bg-primary/85",
        outline:
          "border-border bg-card/80 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-destructive/15 text-destructive hover:bg-destructive/25 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-4",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-5 text-base",
        icon: "size-10",
        "icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-[min(var(--radius-md),12px)]",
        "icon-lg": "size-12",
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
