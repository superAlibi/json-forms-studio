/** @jsxImportSource react */
import { useMemo } from "react"
import {
  DesignerShell,
  defineRender,
  rankWith,
  isSlot,
} from "@jfs/designer-react"
import "@jfs/designer-react/styles.css"
import { CustomLeftPalette } from "./slots/CustomLeftPalette"
import { CustomRightInspector } from "./slots/CustomRightInspector"

export type ReactDesignerDemoProps = {
  variant?: "minimal" | "custom-left" | "custom-right"
}

export default function ReactDesignerDemo(props: ReactDesignerDemoProps) {
  const variant = props.variant ?? "minimal"
  const renderers = useMemo(() => {
    if (variant === "custom-left") {
      return [
        defineRender({
          name: "docs-custom-left",
          renderer: CustomLeftPalette,
          tester: rankWith(10, isSlot("palette")),
        }),
      ]
    }
    if (variant === "custom-right") {
      return [
        defineRender({
          name: "docs-custom-right",
          renderer: CustomRightInspector,
          tester: rankWith(10, isSlot("inspector")),
        }),
      ]
    }
    return []
  }, [variant])

  return (
    <div className="jfs-demo-frame jfs-demo-frame--tall">
      <DesignerShell renderers={renderers} />
    </div>
  )
}
