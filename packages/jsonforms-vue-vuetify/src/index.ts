/**
 * @jfs/jsonforms-vue-vuetify — runtime JSON Forms Vue Vuetify adapter.
 * Independent of `@jfs/vue` designer core (ADR-0012).
 */
import { vuetifyRenderers } from "@jsonforms/vue-vuetify"

export { vuetifyRenderers } from "@jsonforms/vue-vuetify"
export { JsonForms } from "@jsonforms/vue"

export function createVueVuetifyRenderers() {
  return [...vuetifyRenderers]
}

export const vueVuetifyRenderers = [...vuetifyRenderers]
