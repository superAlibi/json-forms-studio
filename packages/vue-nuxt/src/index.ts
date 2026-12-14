/**
 * @jsonforms-studio/vue-nuxt — Nuxt UI chrome skin over `@jsonforms-studio/vue` headless core.
 * Targets Tailwind CSS; exports `cn` (clsx + tailwind-merge).
 */
export { default as DesignerShell } from "./components/DesignerShell.vue"
export { default as PanelCanvas } from "./components/PanelCanvas.vue"
export { default as PropertyPalette } from "./components/PropertyPalette.vue"
export { default as PropertyTree } from "./components/PropertyTree.vue"
export { default as InspectorPanel } from "./components/InspectorPanel.vue"
export { default as StepEditModal } from "./components/StepEditModal.vue"

export { cn } from "./cn"
export type { ClassValue } from "./cn"

export {
  provideTranslation,
  provideI18nConfig,
  useTranslation,
  TranslationKey,
  provideDesignerToast,
  useDesignerToast,
  DesignerToastKey,
  useDesignerShell,
  JFS_DRAG_MIME,
  JFS_DRAG_PREFIX,
  getCurrentDragPayload,
  setDragPayload,
  readDragPayload,
  isJfsDrag,
  defineRender,
  defineRendererEntry,
  defineOptionsRender,
  createRenderRegistry,
  dispatchRenderer,
  dispatchChildRenderer,
  resolvePanelSlotRenderers,
  PANEL_SLOT_CHILDREN,
  PANEL_SLOT_PARENT,
  getSlotParent,
  getSlotChildren,
  isNestedSlot,
  isChildSlotActive,
  rankWith,
  isSlot,
  uiSchemaIsControl,
  uiSchemaTypeIs,
  schemaFormatIs,
  schemaTypeIs,
  resolveSelectedUiSchema,
  resolveSelectedJsonSchema,
  buildSelectionRenderContext,
  NOT_APPLICABLE,
  en,
  zh,
  DEFAULT_LOCALE,
  resolveMessages,
  registerLocale,
  createTranslator,
  translate,
} from "@jsonforms-studio/vue"

export type {
  DesignerNotice,
  DesignerNoticeColor,
  DesignerToastApi,
  UseDesignerShellOptions,
  UseDesignerShellResult,
  DesignerTabItem,
  Translation,
  I18nConfig,
  MessageOverrides,
  MessageKey,
  LocaleCode,
  DesignerDocument,
  DesignerRendererEntry,
} from "@jsonforms-studio/vue"
