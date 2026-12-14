export type {
  DesignerRenderSlot,
  DesignerRenderContext,
  RankedTester,
  DesignerRendererEntry,
  SelectedUiSchema,
  PaletteSlotProps,
  ContainerSlotProps,
  PropertySlotProps,
  DesignAreaSlotProps,
  SelectionScopedSlotProps,
  InspectorSlotProps,
  GeneralSlotProps,
  OptionsSlotProps,
  RuleSlotProps,
  DesignerSlotPropsMap,
} from "./types.js"

export type {
  PaletteContainerInfo,
  PaletteDndGuide,
  SelectionHierarchyLevel,
} from "./slot-context.js"
export {
  PALETTE_DND_MIME,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  buildSelectionHierarchy,
  selectionTypeOf,
  buildAvailablePropertiesSchema,
  resolveSelectedUiSchema,
  resolveSelectedJsonSchema,
  buildSelectionRenderContext,
} from "./slot-context.js"

export {
  NOT_APPLICABLE,
  rankWith,
  and,
  or,
  not,
  isSlot,
  uiSchemaIsControl,
  uiSchemaTypeIs,
  schemaFormatIs,
  schemaTypeIs,
  always,
  type ContextPredicate,
} from "./testers.js"

export { dispatchRenderer, mergeRendererEntries } from "./dispatch.js"

export type { PanelParentSlot } from "./hierarchy.js"
export {
  PANEL_SLOT_CHILDREN,
  PANEL_SLOT_PARENT,
  getSlotParent,
  getSlotChildren,
  isNestedSlot,
  isChildSlotActive,
  dispatchChildRenderer,
  resolvePanelSlotRenderers,
} from "./hierarchy.js"

export {
  defineRender,
  defineRendererEntry,
  defineOptionsRender,
  createRenderRegistry,
  type RenderRegistry,
  type CreateRenderRegistryOptions,
} from "./registry.js"
