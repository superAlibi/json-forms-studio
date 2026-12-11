// @ts-nocheck — Vue global JSX types conflict with React component typings in this SPA.
import { createElement, useEffect, useMemo, useState, type ReactElement } from "react"
import { JsonForms } from "@jsonforms/react"
import {
  materialCells,
  materialRenderers,
} from "@jsonforms/material-renderers"
import { ThemeProvider, createTheme } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import type { JsonSchema, UISchemaElement } from "@jsonforms/core"
import type { JsonFormsPreviewProps } from "../types"
import { isDocumentDark, subscribeDocumentDark } from "../documentTheme"

const renderers = [...materialRenderers]
const cells = [...materialCells]

function useDocumentDark(): boolean {
  const [dark, setDark] = useState(isDocumentDark)
  useEffect(() => subscribeDocumentDark(setDark), [])
  return dark
}

export function MaterialPreview(props: JsonFormsPreviewProps): ReactElement {
  const dark = useDocumentDark()
  const theme = useMemo(
    () =>
      createTheme({
        palette: { mode: dark ? "dark" : "light" },
      }),
    [dark],
  )

  return createElement(
    ThemeProvider,
    { theme },
    createElement(CssBaseline, { enableColorScheme: true }),
    createElement(
      "div",
      {
        className: "jfs-pg-react-material-root",
        style: {
          color: "inherit",
          background: "transparent",
        },
      },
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
    ),
  )
}
