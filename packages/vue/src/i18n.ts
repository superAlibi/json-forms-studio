import {
  en,
  resolveMessages,
  type I18nConfig,
  type MessageOverrides,
  type Translation,
} from "@jsonforms-studio/core"
import {
  computed,
  type ComputedRef,
  type InjectionKey,
  inject,
  type MaybeRefOrGetter,
  provide,
  toValue,
} from "vue"

export const TranslationKey: InjectionKey<ComputedRef<Translation>> = Symbol(
  "JfsTranslation",
)

const defaultTranslation = computed<Translation>(() => en)

/**
 * Provide a resolved {@link Translation} catalog to designer descendants.
 * Prefer `provideTranslation(resolveMessages({ locale, messages }))`.
 */
export function provideTranslation(
  translation: MaybeRefOrGetter<Translation>,
): ComputedRef<Translation> {
  const resolved = computed<Translation>(() => toValue(translation))
  provide(TranslationKey, resolved)
  return resolved
}

/** Inject the nearest provided catalog (English default). */
export function useTranslation(): ComputedRef<Translation> {
  return inject(TranslationKey, defaultTranslation)
}

/** Resolve host `locale` / `messages` props into a catalog and provide it. */
export function provideI18nConfig(
  config: MaybeRefOrGetter<I18nConfig | undefined>,
): ComputedRef<Translation> {
  return provideTranslation(() => resolveMessages(toValue(config)))
}

export type { I18nConfig, MessageOverrides, Translation }
