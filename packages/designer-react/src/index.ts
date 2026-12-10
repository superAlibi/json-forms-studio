/**
 * @jfs/designer-react — ui-schema designer chrome (component library).
 * Consumes `@jfs/core` `defineRender` entries via DesignerShell `renderers`.
 * Pass `locale` / `messages` on DesignerShell (or wrap with `I18nProvider`).
 * Does not ship JSON Forms form preview.
 */
export { DesignerShell } from "./DesignerShell"
export type { DesignerShellProps } from "./DesignerShell"
export { PropertyPalette } from "./PropertyPalette"
export { PanelCanvas } from "./PanelCanvas"
export { InspectorPanel } from "./InspectorPanel"

export {
  TranslationProvider,
  I18nProvider,
  useTranslation,
  TranslationContext,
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
