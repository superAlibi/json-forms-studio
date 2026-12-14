/**
 * @jsonforms-studio/vue — headless (uiless) Vue designer core.
 * Behavior, slots, state, DnD, i18n — no Nuxt UI / shadcn / JSON Forms renderer deps.
 * Pair with `@jsonforms-studio/vue-nuxt` or `@jsonforms-studio/vue-shadcn` for chrome skins.
 */
export { default as DesignerShell } from "./components/DesignerShell.vue"

export {
  provideTranslation,
  provideI18nConfig,
  useTranslation,
  TranslationKey,
} from "./i18n"

export {
  provideDesignerToast,
  useDesignerToast,
  DesignerToastKey,
} from "./toast"
export type {
  DesignerNotice,
  DesignerNoticeColor,
  DesignerToastApi,
} from "./toast"

export {
  JFS_DRAG_MIME,
  JFS_DRAG_PREFIX,
  getCurrentDragPayload,
  setDragPayload,
  readDragPayload,
  isJfsDrag,
} from "./dnd"

export { useDesignerShell } from "./useDesignerShell"
export type {
  UseDesignerShellOptions,
  UseDesignerShellResult,
  DesignerTabItem,
} from "./useDesignerShell"

export {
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
} from "@jsonforms-studio/core"
export type {
  Translation,
  I18nConfig,
  MessageOverrides,
  MessageKey,
  LocaleCode,
  DesignerDocument,
  DesignerRendererEntry,
} from "@jsonforms-studio/core"
