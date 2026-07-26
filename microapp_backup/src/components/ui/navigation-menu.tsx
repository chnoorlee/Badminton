import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-taro"

const NavigationMenuContext = React.createContext<{
  activeItem: string | null
  setActiveItem: (item: string | null) => void
}>({ activeItem: null, setActiveItem: () => {} })

const NavigationMenuItemContext = React.createContext<{
  value: string
} | null>(null)

function NavigationMenu({
  className,
  children,
  ...props
}: ViewProps) {
  const [activeItem, setActiveItem] = React.useState<string | null>(null)

  return (
    <NavigationMenuContext.Provider value={{ activeItem, setActiveItem }}>
      <View
        data-slot="navigation-menu"
        className={cn(
          "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
          className
        )}
        {...props}
      >
        {children}
      </View>
    </NavigationMenuContext.Provider>
  )
}

function NavigationMenuList({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="navigation-menu-list"
      className={cn(
        "group flex flex-1 items-center justify-center gap-0",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  children,
  value,
  ...props
}: ViewProps & { value?: string }) {
  const itemValueRef = React.useRef(
    value ?? `navigation-menu-item-${Math.random().toString(36).slice(2, 10)}`
  )

  return (
    <NavigationMenuItemContext.Provider value={{ value: itemValueRef.current }}>
      <View
        data-slot="navigation-menu-item"
        className={cn("relative", className)}
        {...props}
      >
        {children}
      </View>
    </NavigationMenuItemContext.Provider>
  )
}

const navigationMenuTriggerStyle = cva(
  "group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50"
)

type NavigationMenuTriggerRenderProps = Omit<ViewProps, "children"> & {
  "data-slot": "navigation-menu-trigger"
  "data-state": "open" | "closed"
}

type NavigationMenuTriggerClickEvent = Parameters<
  NonNullable<ViewProps["onClick"]>
>[0]

type NavigationMenuTriggerProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  value?: string
  render?:
    | React.ReactElement
    | ((props: NavigationMenuTriggerRenderProps) => React.ReactNode)
}

function NavigationMenuTrigger({
  className,
  children,
  value,
  render,
  onClick,
  ...props
}: NavigationMenuTriggerProps) {
  const { activeItem, setActiveItem } = React.useContext(NavigationMenuContext)
  const item = React.useContext(NavigationMenuItemContext)
  const resolvedValue = value ?? item?.value ?? null
  const isOpen = resolvedValue !== null && activeItem === resolvedValue
  const handleClick = (event: NavigationMenuTriggerClickEvent) => {
    onClick?.(event)
    setActiveItem(isOpen ? null : resolvedValue)
  }

  const triggerProps: NavigationMenuTriggerRenderProps = {
    "data-slot": "navigation-menu-trigger",
    "data-state": isOpen ? "open" : "closed",
    onClick: handleClick,
    ...props,
  }

  if (render) {
    if (typeof render === "function") {
      return <>{render(triggerProps)}</>
    }

    if (React.isValidElement(render)) {
      const element = render as React.ReactElement<{
        onClick?: ViewProps["onClick"]
      }>

      return React.cloneElement(element, {
        ...triggerProps,
        onClick: (event: NavigationMenuTriggerClickEvent) => {
          element.props.onClick?.(event)
          handleClick(event)
        },
      })
    }
  }

  return (
    <View
      {...triggerProps}
      className={cn(
        navigationMenuTriggerStyle(),
        "group",
        isOpen && "bg-muted/50",
        className
      )}
    >
      {children}{" "}
      <ChevronDown
        className={cn(
          "relative top-px ml-1 size-3 transition duration-300",
          isOpen && "rotate-180"
        )}
      />
    </View>
  )
}

function NavigationMenuContent({
  className,
  value,
  children,
  ...props
}: ViewProps & { value?: string }) {
  const item = React.useContext(NavigationMenuItemContext)
  const { activeItem } = React.useContext(NavigationMenuContext)
  const resolvedValue = value ?? item?.value ?? null
  const isOpen = resolvedValue !== null && activeItem === resolvedValue

  if (!isOpen) return null

  return (
    <View
      data-slot="navigation-menu-content"
      className={cn(
        "absolute top-full left-0 z-50 w-auto rounded-lg bg-popover p-1 text-popover-foreground shadow ring-1 ring-foreground/10",
        className
      )}
      {...props}
    >
      {children}
    </View>
  )
}

function NavigationMenuPositioner({ children, ...props }: ViewProps) {
  return (
    <View data-slot="navigation-menu-positioner" {...props}>
      {children}
    </View>
  )
}

function NavigationMenuLink({
  className,
  active = false,
  ...props
}: ViewProps & { active?: boolean }) {
  return (
    <View
      data-slot="navigation-menu-link"
      className={cn(
        "flex items-center gap-2 rounded-lg p-2 text-sm transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 [&_svg:not([class*='size-'])]:size-4",
        active && "bg-muted/50 hover:bg-muted",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuIndicator({ className, ...props }: ViewProps) {
  return (
    <View
      data-slot="navigation-menu-indicator"
      className={cn(
        "top-full z-1 flex h-1.5 items-end justify-center overflow-hidden",
        className
      )}
      {...props}
    >
      <View className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
    </View>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
}
