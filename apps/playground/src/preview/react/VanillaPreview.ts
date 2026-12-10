// @ts-nocheck — Vue global JSX types conflict with React component typings in this SPA.
import { createElement, type ReactElement } from "react"
import { JsonForms } from "@jsonforms/react"
import { vanillaCells, vanillaRenderers } from "@jsonforms/vanilla-renderers"
import type { JsonSchema, UISchemaElement } from "@jsonforms/core"
import type { JsonFormsPreviewProps } from "../types"

const renderers = [...vanillaRenderers]
const cells = [...vanillaCells]

export function VanillaPreview(props: JsonFormsPreviewProps): ReactElement {
  return createElement(JsonForms, {
    schema: props.schema as JsonSchema,
    uischema: props.uischema as unknown as UISchemaElement,
    data: props.data,
    renderers,
    cells,
    onChange: ({ data }) => {
      props.onChange?.(data as Record<string, unknown>)
    },
  })
}
