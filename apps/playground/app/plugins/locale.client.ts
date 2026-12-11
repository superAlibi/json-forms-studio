import { applyHostLocale } from "../i18n/locale"

/** Apply `?locale=` or the last in-app choice before the designer paints. */
export default defineNuxtPlugin(() => {
  applyHostLocale()
})
