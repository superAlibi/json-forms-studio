export { en } from "./en.js"
export { zh } from "./zh.js"
export type { Translation } from "./types.js"
export {
  createTranslator,
  DEFAULT_LOCALE,
  ensureBuiltinLocales,
  listRegisteredLocales,
  registerLocale,
  resolveMessages,
  resetLocaleRegistryForTests,
  translate,
  type I18nConfig,
  type LocaleCode,
  type MessageKey,
  type MessageOverrides,
  type TranslateFn,
} from "./resolve.js"
