import * as React from "react"
import { View, type ViewProps } from "@tarojs/components"

const CollapsibleContext = React.createContext<{
  open: boolean
  toggle: () => void
}>({ open: false, toggle: () => {} })

type CollapsibleTriggerRenderProps = Omit<ViewProps, "children"> & {
  "data-slot": "collapsible-trigger"
  "data-state": "open" | "closed"
}

type CollapsibleTriggerClickEvent = Parameters<
  NonNullable<ViewProps["onClick"]>
>[0]

type CollapsibleTriggerProps = Omit<ViewProps, "children"> & {
  children?: React.ReactNode
  render?:
    | React.ReactElement
    | ((props: CollapsibleTriggerRenderProps) => React.ReactNode)
}

function Collapsible({
  open: openProp,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: ViewProps & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [internal, setInternal] = React.useState(defaultOpen ?? false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : internal

  const toggle = React.useCallback(() => {
    const next = !open
    if (!controlled) setInternal(next)
    onOpenChange?.(next)
  }, [open, controlled, onOpenChange])

  return (
    <CollapsibleContext.Provider value={{ open, toggle }}>
      <View data-slot="collapsible" data-state={open ? "open" : "closed"} {...props}>
        {children}
      </View>
    </CollapsibleContext.Provider>
  )
}

function CollapsibleTrigger({
  children,
  render,
  onClick,
  ...props
}: CollapsibleTriggerProps) {
  const { open, toggle } = React.useContext(CollapsibleContext)
  const handleClick = (event: CollapsibleTriggerClickEvent) => {
    onClick?.(event)
    toggle()
  }

  const triggerProps: CollapsibleTriggerRenderProps = {
    "data-slot": "collapsible-trigger",
    "data-state": open ? "open" : "closed",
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
        onClick: (event: CollapsibleTriggerClickEvent) => {
          element.props.onClick?.(event)
          handleClick(event)
        },
      })
    }
  }

  return (
    <View {...triggerProps}>
      {children}
    </View>
  )
}

function CollapsibleContent({ children, ...props }: ViewProps) {
  const { open } = React.useContext(CollapsibleContext)
  if (!open) return null
  return (
    <View data-slot="collapsible-content" {...props}>
      {children}
    </View>
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
