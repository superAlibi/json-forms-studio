import { computed, ref } from "vue"
import {
  formatMessage,
  normalizeLocale,
  resolvePlaygroundMessages,
  type PlaygroundLocale,
  type PlaygroundMessages,
} from "./messages"

const STORAGE_KEY = "jfs-playground-locale"

/**
 * Active playground locale. Initial value is host-passable:
 * `?locale=en|zh` wins, then a previously chosen value in localStorage,
 * then English — the same codes DesignerShell accepts on `locale`.
 */
export const playgroundLocale = ref<PlaygroundLocale>(readHostLocale())

export const playgroundMessages = computed<PlaygroundMessages>(() =>
  resolvePlaygroundMessages(playgroundLocale.value),
)

export function t(
  key: keyof PlaygroundMessages,
  params?: Record<string, string | number>,
): string {
  const text = playgroundMessages.value[key]
  return params ? formatMessage(text, params) : text
}

/** Read the locale a host passed on the URL, or the last in-app choice. */
export function readHostLocale(): PlaygroundLocale {
  if (typeof window === "undefined") return "en"
  const fromQuery = new URLSearchParams(window.location.search).get("locale")
  if (fromQuery === "en" || fromQuery === "zh") return fromQuery
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "en" || stored === "zh") return stored
  } catch {
    // Private mode can block storage; the query and default still work.
  }
  return normalizeLocale(fromQuery)
}

export function setPlaygroundLocale(next: string): void {
  const locale = normalizeLocale(next)
  playgroundLocale.value = locale
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // Ignore storage failures; the in-memory locale still applies.
  }
  const url = new URL(window.location.href)
  url.searchParams.set("locale", locale)
  window.history.replaceState(window.history.state, "", url)
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en"
  document.title = resolvePlaygroundMessages(locale).pageTitle
}

/** Apply the host locale to the document on first paint. */
export function applyHostLocale(): void {
  setPlaygroundLocale(playgroundLocale.value)
}
