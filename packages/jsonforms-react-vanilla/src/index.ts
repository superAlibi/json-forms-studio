/**
 * @jfs/jsonforms-react-vanilla — runtime JSON Forms React vanilla adapter.
 * Independent of designer packages (ADR-0012).
 */
export {
  vanillaRenderers,
  vanillaCells,
} from "@jsonforms/vanilla-renderers"
export { JsonForms } from "@jsonforms/react"

import {
  vanillaCells,
  vanillaRenderers,
} from "@jsonforms/vanilla-renderers"

export function createReactVanillaRenderers() {
  return [...vanillaRenderers]
}

export function createReactVanillaCells() {
  return [...vanillaCells]
}

export const reactVanillaRenderers = [...vanillaRenderers]
export const reactVanillaCells = [...vanillaCells]
