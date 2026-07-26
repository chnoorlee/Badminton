import * as React from "react"

type DataIconAlign = "inline-start" | "inline-end"

function collectDataIconState(children: React.ReactNode) {
  let hasInlineStartIcon = false
  let hasInlineEndIcon = false

  const visit = (node: React.ReactNode) => {
    React.Children.forEach(node, (child) => {
      if (!React.isValidElement(child)) return

      const iconAlign = (child.props as { "data-icon"?: DataIconAlign })["data-icon"]
      if (iconAlign === "inline-start") hasInlineStartIcon = true
      if (iconAlign === "inline-end") hasInlineEndIcon = true

      if (child.props?.children) {
        visit(child.props.children)
      }
    })
  }

  visit(children)

  return { hasInlineStartIcon, hasInlineEndIcon }
}

export { collectDataIconState }
