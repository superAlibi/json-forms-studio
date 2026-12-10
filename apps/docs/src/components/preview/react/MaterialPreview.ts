// @ts-nocheck — Vue global JSX types conflict with React component typings in this SPA.
import { createElement, type ReactElement } from "react"
import { JsonForms } from "@jsonforms/react"
import {
  materialCells,
  materialRenderers,
} from "@jsonforms/material-renderers"
import { ThemeProvider, createTheme } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import type { JsonSchema, UISchemaElement } from "@jsonforms/core"
import type { JsonFormsPreviewProps } from "../types"

const renderers = [...materialRenderers]
const cells = [...materialCells]
const theme = createTheme()

export function MaterialPreview(props: JsonFormsPreviewProps): ReactElement {
  return createElement(
    ThemeProvider,
    { theme },
    createElement(CssBaseline),
    createElement(JsonForms, {
      schema: props.schema as JsonSchema,
      uischema: props.uischema as unknown as UISchemaElement,
      data: props.data,
      renderers,
      cells,
      onChange: ({ data }) => {
        props.onChange?.(data as Record<string, unknown>)
      },
    }),
  )
}
