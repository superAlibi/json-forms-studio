/** @jsxImportSource react */
import { DesignerShell } from "@jfs/designer-react"
import "@jfs/designer-react/styles.css"

/**
 * React island hosts the designer chrome. Form preview mounts as a sibling
 * consumer demo on the Astro page (Vue MultiFrameworkFormPreview) — not in the
 * shared top chrome, and not inside @jfs/designer-react.
 */
export default function ReactPreviewIslandDemo() {
  return (
    <div className="jfs-demo-frame jfs-demo-frame--tall">
      <DesignerShell />
    </div>
  )
}
