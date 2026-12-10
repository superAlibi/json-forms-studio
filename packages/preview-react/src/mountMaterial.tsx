import { createElement, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"
import { ThemeProvider, createTheme } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import {
  materialRenderers,
  materialCells,
} from "@jsonforms/material-renderers"
import type {
  JsonFormsCellRendererRegistryEntry,
  JsonFormsRendererRegistryEntry,
} from "@jsonforms/core"
import type {
  JsonFormsPreviewProps,
  PreviewMountHandle,
} from "@jfs/preview-registry"
import { ReactPreviewForm } from "./ReactPreviewForm"

const renderers = [...materialRenderers] as JsonFormsRendererRegistryEntry[]
const cells = [...materialCells] as JsonFormsCellRendererRegistryEntry[]
const theme = createTheme({ palette: { mode: "light" } })

function MaterialShell(props: {
  schema: Record<string, unknown>
  uischema: Record<string, unknown>
  data: Record<string, unknown>
  onChange?: (data: Record<string, unknown>) => void
}): ReactNode {
  return createElement(
    ThemeProvider,
    { theme },
    createElement(
      LocalizationProvider,
      { dateAdapter: AdapterDayjs },
      createElement(CssBaseline, null),
      createElement(ReactPreviewForm, {
        schema: props.schema,
        uischema: props.uischema,
        data: props.data,
        renderers,
        cells,
        onChange: props.onChange,
      }),
    ),
  )
}

export function mountReactMaterial(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  let current = { ...props }
  const root: Root = createRoot(el)
  el.classList.add("jfs-preview-react-material")

  const render = () => {
    root.render(
      createElement(MaterialShell, {
        schema: current.schema,
        uischema: current.uischema,
        data: current.data,
        onChange: (data) => {
          current = { ...current, data }
          current.onChange?.(data)
        },
      }),
    )
  }
  render()

  return {
    update(next) {
      current = { ...next }
      render()
    },
    destroy() {
      root.unmount()
      el.classList.remove("jfs-preview-react-material")
      el.replaceChildren()
    },
  }
}
