/**
 * @jfs/react-shadcn — ui-schema designer chrome styled with plain CSS.
 * DesignerShell is palette / canvas / inspector only — app toolbars
 * (sample / import / export) belong in the host demo shell.
 * Consumes `@jfs/core` `defineRender` via `renderers`; optional controlled `document`.
 * Pass `locale` / `messages` (or wrap with `I18nProvider`) for i18n.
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
} from "@jfs/core"
export type {
  Translation,
  I18nConfig,
  MessageOverrides,
  MessageKey,
  LocaleCode,
} from "@jfs/core"
