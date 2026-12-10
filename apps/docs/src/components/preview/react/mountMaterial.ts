// @ts-nocheck — Vue global JSX types conflict with React component typings in this SPA.
import { createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import type { JsonFormsPreviewProps, PreviewMountHandle } from "../types"
import { MaterialPreview } from "./MaterialPreview"

export function mountReactMaterial(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  el.classList.add("jfs-pg-react-material")
  const root: Root = createRoot(el)
  let current = props

  const render = () => {
    root.render(createElement(MaterialPreview, current))
  }
  render()

  return {
    update(next) {
      current = next
      render()
    },
    destroy() {
      root.unmount()
      el.classList.remove("jfs-pg-react-material")
      el.replaceChildren()
    },
  }
}
