import { createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import {
  vanillaRenderers,
  vanillaCells,
} from "@jsonforms/vanilla-renderers"
import type {
  JsonFormsCellRendererRegistryEntry,
  JsonFormsRendererRegistryEntry,
} from "@jsonforms/core"
import type {
  JsonFormsPreviewProps,
  PreviewMountHandle,
} from "@jfs/preview-registry"
import { ReactPreviewForm } from "./ReactPreviewForm"
import vanillaThemeCss from "./vanilla.css?inline"

const renderers = [...vanillaRenderers] as JsonFormsRendererRegistryEntry[]
const cells = [...vanillaCells] as JsonFormsCellRendererRegistryEntry[]

function ensureReactVanillaTheme() {
  const id = "jfs-preview-react-vanilla-theme"
  if (document.getElementById(id)) return
  const style = document.createElement("style")
  style.id = id
  style.textContent = vanillaThemeCss
  document.head.appendChild(style)
}

export function mountReactVanilla(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  let current = { ...props }
  const root: Root = createRoot(el)
  ensureReactVanillaTheme()
  el.classList.add("jfs-preview-react-vanilla")

  const render = () => {
    root.render(
      createElement(ReactPreviewForm, {
        schema: current.schema,
        uischema: current.uischema,
        data: current.data,
        renderers,
        cells,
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
      el.classList.remove("jfs-preview-react-vanilla")
      el.replaceChildren()
    },
  }
}
