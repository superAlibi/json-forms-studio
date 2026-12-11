import { playgroundLocale, playgroundMessages, setPlaygroundLocale, t } from "./locale"

/** Playground chrome strings for the active locale. */
export function usePlaygroundI18n() {
  return {
    locale: playgroundLocale,
    messages: playgroundMessages,
    setLocale: setPlaygroundLocale,
    t,
  }
}
