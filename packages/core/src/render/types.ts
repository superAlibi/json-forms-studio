import type {
  ContainerNode,
  ContainerPatch,
  ControlNode,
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
 * Designer chrome slots (host customization surface).
 *
 * Top-level panes: `palette` | `designArea` | `inspector`.
 * Nested under **default** palette: `container` | `property`.
 * Nested under **default** inspector: `general` | `options` | `rule`.
 *
 * Overriding a parent pane deactivates that parent's child slots
 * (see {@link PANEL_SLOT_CHILDREN} / `dispatchChildRenderer`).
 */
export type DesignerRenderSlot =
  | "palette"
  | "container"
  | "property"
  | "designArea"
  | "inspector"
  | "general"
  | "options"
  | "rule"

/**
 * Selected ui-schema node for selection-scoped slots.
 * Control includes `scope` / `options` / `rule`; layouts include their fields.
 */
export type SelectedUiSchema = ControlNode | ContainerNode | PanelNode

/**
 * Context passed to testers / dispatch (JSON Forms–style).
 *
 * Selection-scoped slots (`inspector` / `general` / `options` / `rule`) always
 * carry `uiSchema` + resolved `jsonSchema` (explicit `null` when N/A or
 * unresolved) so custom renderers can rank on type/format/enum without forking
 * the shell.
 */
export type DesignerRenderContext = {
  slot: DesignerRenderSlot
  /** Optional path hint for future nested slot dispatch. */
  path?: string[]
  /** Current canvas selection path (when known). */
  selection?: SelectionPath | null
  /**
   * Selected ui-schema node (`type`, `scope` when Control, `options`, `rule`, …).
   * `null` when nothing is selected; may be omitted for non-selection slots.
   */
  uiSchema?: SelectedUiSchema | null
  /**
   * JSON Schema fragment resolved from Control `scope` against the document root
   * (or array `items` for detail children). Explicit `null` when the selection is
   * not a Control or the scope cannot be resolved — never silently omitted on
   * selection-scoped dispatch.
   */
  jsonSchema?: JsonSchema | null
}

/** `(ctx) => rank`; use {@link NOT_APPLICABLE} (-1) when not applicable. */
export type RankedTester = (ctx: DesignerRenderContext) => number

/**
 * Single registration unit — mirrors json-schema-editor `defineRendererEntry`,
 * exposed here as {@link defineRender}.
 *
 * For Advanced `options` overrides, carry **tester + renderer + business
 * `propsSchema`** together so a match tells the studio which serializable
 * control options schema to show. `propsSchema` comes from the control
 * package `propsToSchema` export — **not** JSON Forms runtime / renderer props.
 */
export type DesignerRendererEntry<TComponent = unknown> = {
  name: string
  renderer: TComponent
  tester: RankedTester
  /**
   * Business propsSchema (`propsToSchema` → designer options).
   * Used after the tester matches (typically `options` slot).
   */
  propsSchema?: JsonSchema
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

/** Nested containers strip inside the default palette. */
export type ContainerSlotProps = Pick<PaletteSlotProps, "containers" | "dnd">

/** Nested schema property tree inside the default palette. */
export type PropertySlotProps = Pick<
  PaletteSlotProps,
  "propertyTree" | "hasSchema" | "usedScopeCounts" | "jsonSchema" | "dnd"
>

/**
 * Shared props for selection-scoped slots: whole-panel `inspector` and
 * nested `general` / `options` / `rule` overrides. Testers receive the same
 * `uiSchema` + `jsonSchema` pair via {@link DesignerRenderContext}.
 */
export type SelectionScopedSlotProps = {
  doc: DesignerDocument
  selection: SelectionPath | null
  /**
   * Selected ui-schema node (panel / container / Control).
   * `null` when nothing is selected.
   */
  uiSchema: SelectedUiSchema | null
  /**
   * JSON Schema resolved from Control `scope` against `doc.jsonSchema`
   * (detail children resolve against the host array `items`).
   * Explicit `null` when not a Control or scope cannot resolve.
   */
  jsonSchema: JsonSchema | null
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

/** Framework-agnostic props for the inspector / property panel slot. */
export type InspectorSlotProps = SelectionScopedSlotProps

/** Nested general / basic settings group (same selection props shape). */
export type GeneralSlotProps = SelectionScopedSlotProps

/**
 * Nested Advanced options group override.
 * Includes `propsSchema` from the matched {@link DesignerRendererEntry}
 * so the panel can render JSON Forms over the control's business options.
 */
export type OptionsSlotProps = SelectionScopedSlotProps & {
  /**
   * Business propsSchema from the matched defineRender entry, or `null`
   * when the entry did not declare one.
   */
  propsSchema: JsonSchema | null
}

/** Nested Side-effect conditions (`rule`) group override. */
export type RuleSlotProps = SelectionScopedSlotProps

export type DesignerSlotPropsMap = {
  palette: PaletteSlotProps
  container: ContainerSlotProps
  property: PropertySlotProps
  designArea: DesignAreaSlotProps
  inspector: InspectorSlotProps
  general: GeneralSlotProps
  options: OptionsSlotProps
  rule: RuleSlotProps
}
