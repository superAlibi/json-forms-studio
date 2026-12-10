/**
 * @jfs/designer-react — ui-schema designer chrome (component library).
 * Consumes `@jfs/core` `defineRender` entries via DesignerShell `renderers`.
 * Does not ship JSON Forms form preview.
 */
export { DesignerShell } from "./DesignerShell"
export type { DesignerShellProps } from "./DesignerShell"
export { PropertyPalette } from "./PropertyPalette"
export { PanelCanvas } from "./PanelCanvas"
export { InspectorPanel } from "./InspectorPanel"

export {
  defineRender,
  defineRendererEntry,
  createRenderRegistry,
  dispatchRenderer,
  rankWith,
  isSlot,
  NOT_APPLICABLE,
} from "@jfs/core"
