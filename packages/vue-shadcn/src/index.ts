/**
 * @jsonforms-studio/vue-shadcn — shadcn-vue chrome skin over `@jsonforms-studio/vue` (skeleton).
 *
 * Targets Tailwind CSS and exports `cn`. Pane components are placeholders
 * until shadcn-vue primitives are wired; hosts should use `@jsonforms-studio/vue`
 * headless slots or `@jsonforms-studio/vue-nuxt` for a complete chrome today.
 *
 * @see docs/adr/0012-vue-uiless-and-ui-packages.md
 */
export { cn } from "./cn"
export type { ClassValue } from "./cn"

export { default as DesignerShell } from "./components/DesignerShell.vue"

/** Re-export headless APIs so hosts can depend on one skin entry. */
export {
  provideTranslation,
  provideI18nConfig,
  useTranslation,
  TranslationKey,
  provideDesignerToast,
  useDesignerToast,
  DesignerToastKey,
  useDesignerShell,
  defineRender,
  defineRendererEntry,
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
} from "@jsonforms-studio/vue"

export type {
  UseDesignerShellOptions,
  UseDesignerShellResult,
  DesignerToastApi,
  Translation,
  I18nConfig,
  MessageOverrides,
  DesignerDocument,
  DesignerRendererEntry,
} from "@jsonforms-studio/vue"
