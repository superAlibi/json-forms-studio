export type {
  JsonSchema,
  LayoutOrientation,
  ArrayDetailLayout,
  LayoutElement,
  ControlOptions,
  ControlRule,
  ControlNode,
  ContainerNode,
  PanelNode,
  Step,
  StepPatch,
  DesignerDocument,
  DesignerIssue,
  DragPayload,
  DropTarget,
  SchemaPropertyNode,
  SelectionPath,
  ControlPatch,
  ContainerPatch,
} from "./types.js"

export {
  getControlDetail,
  controlHasDetail,
  ensureControlDetail,
} from "./array-detail.js"

export {
  createEmptyPanel,
  createStep,
  createEmptyDocument,
  getActiveStep,
  isStepEmpty,
  stepDisplayTitle,
} from "./document.js"

export {
  isControlNode,
  isContainerNode,
  validatePanelNesting,
  NESTING_WARN_DEPTH,
  maxContainerDepth,
  panelHasDeepNesting,
  collectNestingDepthWarnings,
} from "./nesting.js"

export {
  parsePath,
  rootPath,
  insidePath,
  childPath,
  detailPath,
  isDetailPath,
  isControlHostPath,
  getNodeAtPath,
  getActivePanel,
  containerPathOf,
  ancestorPaths,
} from "./paths.js"

export { canDrop } from "./placement.js"

export {
  buildPropertyTree,
  collectLeafScopes,
  collectBindableScopes,
  schemaHasProperties,
} from "./schema.js"

export type { PalettePropertyKind } from "./property-mapping.js"
export {
  resolveSchemaAtPointer,
  classifyPropertySchema,
  classifyPropertyNode,
  collectObjectChildControls,
  buildArrayControl,
  buildObjectGroup,
  mapPalettePropertyDrop,
} from "./property-mapping.js"

export { validateDocument } from "./validate.js"

export {
  createAlwaysHideRule,
  isAlwaysHideRule,
  stripLegacyHideOptions,
  hasLegacyHideOptions,
  controlIsHidden,
  applyControlHide,
} from "./visibility.js"

export type { SelectedTarget } from "./selection.js"
export {
  resolveSelection,
  isSelectionValid,
  coerceSelection,
  selectionLabel,
} from "./selection.js"

export type { ScopePolicy } from "./scopes.js"
export {
  collectUsedScopes,
  collectUsedScopeSet,
  countScopeUsage,
  isScopeUsed,
  findDuplicateScopes,
  evaluateScopePlacement,
  validateDuplicateScopes,
} from "./scopes.js"

export type { CommandResult } from "./commands.js"
export {
  setActiveStep,
  addStep,
  renameStep,
  updateStep,
  removeStep,
  setJsonSchema,
  addControl,
  addContainer,
  moveNode,
  removeNode,
  setPanelOrientation,
  applyDrop,
  updateControl,
  updateContainer,
} from "./commands.js"

export type { JsonFormsBundle } from "./serialize.js"
export {
  serializeDocument,
  parseDocument,
  exportJsonFormsBundle,
} from "./serialize.js"

export type {
  InspectorFieldControl,
  InspectorFieldDef,
  InspectorFieldId,
  InspectorFieldOption,
  InspectorGroupId,
  InspectorGroupKind,
  InspectorPropertyGroup,
  ControlInspectorContext,
  InspectorPatchContext,
  ControlRuleForm,
  RuleConditionField,
  RuleConditionOperator,
  RuleEffect,
} from "./inspector/index.js"
export {
  RULE_EFFECTS,
  applyRuleFormPatch,
  buildControlInspectorGroups,
  buildControlInspectorGroupsFromDoc,
  buildControlRuleFromForm,
  controlIsArrayControl,
  enumConstOptionValue,
  findRuleConditionField,
  isRuleEffect,
  listRuleConditionFields,
  patchFromInspectorField,
  readControlInspectorField,
  readControlRuleForm,
  schemaEnumValues,
} from "./inspector/index.js"

export type {
  Translation,
  I18nConfig,
  LocaleCode,
  MessageKey,
  MessageOverrides,
  TranslateFn,
} from "./i18n/index.js"
export {
  en,
  zh,
  DEFAULT_LOCALE,
  createTranslator,
  ensureBuiltinLocales,
  listRegisteredLocales,
  registerLocale,
  resolveMessages,
  translate,
} from "./i18n/index.js"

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
  RenderRegistry,
  CreateRenderRegistryOptions,
  ContextPredicate,
  PaletteContainerInfo,
  PaletteDndGuide,
  SelectionHierarchyLevel,
  PanelParentSlot,
} from "./render/index.js"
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
  dispatchRenderer,
  mergeRendererEntries,
  defineRender,
  defineRendererEntry,
  defineOptionsRender,
  createRenderRegistry,
  PALETTE_DND_MIME,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  buildSelectionHierarchy,
  selectionTypeOf,
  buildAvailablePropertiesSchema,
  resolveSelectedUiSchema,
  resolveSelectedJsonSchema,
  buildSelectionRenderContext,
  PANEL_SLOT_CHILDREN,
  PANEL_SLOT_PARENT,
  getSlotParent,
  getSlotChildren,
  isNestedSlot,
  isChildSlotActive,
  dispatchChildRenderer,
  resolvePanelSlotRenderers,
} from "./render/index.js"
