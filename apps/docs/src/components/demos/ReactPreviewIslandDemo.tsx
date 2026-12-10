/** @jsxImportSource react */
import ReactDemoHost from "./ReactDemoHost"

/**
 * React island: demo app toolbar + DesignerShell. Form preview mounts as a
 * sibling consumer on the Astro page (Vue MultiFrameworkFormPreview).
 */
export default function ReactPreviewIslandDemo() {
  return (
    <div className="jfs-demo-frame jfs-demo-frame--tall">
      <ReactDemoHost />
    </div>
  )
}
