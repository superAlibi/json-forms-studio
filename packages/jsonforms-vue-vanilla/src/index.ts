/**
 * @jfs/jsonforms-vue-vanilla — runtime JSON Forms Vue vanilla adapter.
 * Independent of `@jfs/vue` designer core (ADR-0012).
 */
import { vanillaRenderers } from "@jsonforms/vue-vanilla"

export { vanillaRenderers } from "@jsonforms/vue-vanilla"
export { JsonForms } from "@jsonforms/vue"

/** Default renderer registry for Vue + vanilla. */
export function createVueVanillaRenderers() {
  return [...vanillaRenderers]
}

export const vueVanillaRenderers = [...vanillaRenderers]
