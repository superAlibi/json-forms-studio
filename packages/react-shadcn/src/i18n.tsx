/** @jsxImportSource react */
import {
  en,
  resolveMessages,
  type I18nConfig,
  type MessageOverrides,
  type Translation,
} from "@jsonforms-studio/core"
import {
  createContext,
  createElement,
  useContext,
  useMemo,
  type ReactNode,
} from "react"

export const TranslationContext = createContext<Translation>(en)

export function TranslationProvider(props: {
  translation: Translation
  children: ReactNode
}) {
  return createElement(
    TranslationContext.Provider,
    { value: props.translation },
    props.children,
  )
}

/** Resolve host locale/messages and provide to the subtree. */
export function I18nProvider(props: {
  locale?: string
  messages?: MessageOverrides
  children: ReactNode
}) {
  const translation = useMemo(
    () =>
      resolveMessages({
        locale: props.locale,
        messages: props.messages,
      }),
    [props.locale, props.messages],
  )
  return createElement(TranslationProvider, {
    translation,
    children: props.children,
  })
}

export function useTranslation(): Translation {
  return useContext(TranslationContext)
}

export type { I18nConfig, MessageOverrides, Translation }
