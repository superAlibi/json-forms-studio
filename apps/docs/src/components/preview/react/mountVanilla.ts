// @ts-nocheck — Vue global JSX types conflict with React component typings in this SPA.
import { createElement } from "react"
import { createRoot, type Root } from "react-dom/client"
import type { JsonFormsPreviewProps, PreviewMountHandle } from "../types"
import { VanillaPreview } from "./VanillaPreview"
import vanillaThemeCss from "./vanilla.css?inline"

function ensureTheme() {
  const id = "jfs-pg-react-vanilla-theme"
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
  ensureTheme()
  el.classList.add("jfs-pg-react-vanilla")
  const root: Root = createRoot(el)
  let current = props

  const render = () => {
    root.render(createElement(VanillaPreview, current))
  }
  render()

  return {
    update(next) {
      current = next
      render()
    },
    destroy() {
      root.unmount()
      el.classList.remove("jfs-pg-react-vanilla")
      el.replaceChildren()
    },
  }
}
