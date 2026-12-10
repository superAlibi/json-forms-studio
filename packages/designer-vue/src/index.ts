/**
 * @jfs/designer-vue — ui-schema designer chrome (component library).
 * Host apps mount DesignerShell inside UApp + Nuxt UI (see apps/docs demos).
 * Optional `renderers` prop consumes `@jfs/core` `defineRender` entries.
 * Pass `locale` / `messages` on DesignerShell (or `provideTranslation`) for i18n.
 * Does not ship JSON Forms form preview — that belongs to JSON Forms consumers.
 */
export { default as DesignerShell } from "./components/DesignerShell.vue"
export { default as PanelCanvas } from "./components/PanelCanvas.vue"
export { default as PropertyPalette } from "./components/PropertyPalette.vue"
export { default as InspectorPanel } from "./components/InspectorPanel.vue"
export { default as StepEditModal } from "./components/StepEditModal.vue"

export {
  provideTranslation,
  provideI18nConfig,
  useTranslation,
  TranslationKey,
} from "./i18n"

export {
  defineRender,
  defineRendererEntry,
  createRenderRegistry,
  dispatchRenderer,
  rankWith,
  isSlot,
  NOT_APPLICABLE,
  en,
  zh,
  DEFAULT_LOCALE,
  resolveMessages,
  registerLocale,
  createTranslator,
  translate,
} from "@jfs/core"
export type {
  Translation,
  I18nConfig,
  MessageOverrides,
  MessageKey,
  LocaleCode,
} from "@jfs/core"
