/**
 * @jfs/jsonforms-react-material — runtime JSON Forms React Material adapter.
 * Independent of designer packages (ADR-0012).
 */
export {
  materialRenderers,
  materialCells,
} from "@jsonforms/material-renderers"
export { JsonForms } from "@jsonforms/react"

import {
  materialCells,
  materialRenderers,
} from "@jsonforms/material-renderers"

export function createReactMaterialRenderers() {
  return [...materialRenderers]
}

export function createReactMaterialCells() {
  return [...materialCells]
}

export const reactMaterialRenderers = [...materialRenderers]
export const reactMaterialCells = [...materialCells]
