export type {
  DesignerRenderSlot,
  DesignerRenderContext,
  RankedTester,
  DesignerRendererEntry,
  PaletteSlotProps,
  DesignAreaSlotProps,
  InspectorSlotProps,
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
} from "./slot-context.js"

export {
  NOT_APPLICABLE,
  rankWith,
  and,
  or,
  not,
  isSlot,
  always,
  type ContextPredicate,
} from "./testers.js"

export { dispatchRenderer, mergeRendererEntries } from "./dispatch.js"

export {
  defineRender,
  defineRendererEntry,
  createRenderRegistry,
  type RenderRegistry,
  type CreateRenderRegistryOptions,
} from "./registry.js"
