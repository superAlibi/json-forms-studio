import type {
  ContainerPatch,
  ControlPatch,
  DesignerDocument,
  DragPayload,
  DropTarget,
  JsonSchema,
  LayoutOrientation,
  PanelNode,
  SchemaPropertyNode,
  SelectionPath,
} from "../types.js"
import type {
  PaletteContainerInfo,
  PaletteDndGuide,
  SelectionHierarchyLevel,
} from "./slot-context.js"

/**
 * Coarse designer chrome slots (host customization surface).
 * Finer-grained row/control slots may be added later; v1 matches the three-pane layout.
 */
export type DesignerRenderSlot = "palette" | "designArea" | "inspector"

/** Context passed to testers / dispatch (JSON Forms–style). */
export type DesignerRenderContext = {
  slot: DesignerRenderSlot
  /** Optional path hint for future nested slot dispatch. */
  path?: string[]
}

/** `(ctx) => rank`; use {@link NOT_APPLICABLE} (-1) when not applicable. */
export type RankedTester = (ctx: DesignerRenderContext) => number

/**
 * Single registration unit — mirrors json-schema-editor `defineRendererEntry`,
 * exposed here as {@link defineRender}.
 */
export type DesignerRendererEntry<TComponent = unknown> = {
  name: string
  renderer: TComponent
  tester: RankedTester
  title?: string
  description?: string
  defaultOptions?: Record<string, unknown>
}

/** Framework-agnostic props for the palette slot. */
export type PaletteSlotProps = {
  propertyTree: SchemaPropertyNode[]
  hasSchema: boolean
  usedScopeCounts: ReadonlyMap<string, number>
  /** Original document json-schema (designer never mutates it in place). */
  jsonSchema: JsonSchema
  /** Available grouping containers for a custom left panel. */
  containers: readonly PaletteContainerInfo[]
  /** How DnD should work when hosts replace the default palette. */
  dnd: PaletteDndGuide
}

/** Framework-agnostic props for the design / canvas slot. */
export type DesignAreaSlotProps = {
  doc: DesignerDocument
  panel: PanelNode | undefined
  selection: SelectionPath | null
  stepLabel?: string
  orientation: LayoutOrientation
  onDrop: (payload: DragPayload, target: DropTarget) => void
  onSelect: (path: SelectionPath | null) => void
  onRemove: (path: string) => void
  onReject: (message: string) => void
  onSelectPanel: () => void
  onToggleOrientation: () => void
}

/** Framework-agnostic props for the inspector / property panel slot. */
export type InspectorSlotProps = {
  doc: DesignerDocument
  selection: SelectionPath | null
  /**
   * Hierarchy from panel root → selected node in the UI edit area
   * (empty when nothing is selected).
   */
  selectionHierarchy: SelectionHierarchyLevel[]
  /** ui-schema `type` of the selection, or null. */
  selectionType: string | null
  /**
   * JSON Schema of properties available to edit for the selection's type
   * (panel orientation, container fields, or Control inspector + bound schema).
   */
  availablePropertiesSchema: JsonSchema | null
  onSelectPanel: () => void
  onUpdateControl: (path: string, patch: ControlPatch) => void
  onUpdateContainer: (path: string, patch: ContainerPatch) => void
  onSetOrientation: (orientation: LayoutOrientation) => void
  onRemove: (path: string) => void
}

export type DesignerSlotPropsMap = {
  palette: PaletteSlotProps
  designArea: DesignAreaSlotProps
  inspector: InspectorSlotProps
}
