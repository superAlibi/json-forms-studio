/** @jsxImportSource solid-js */
// @ts-nocheck — Solid JSX is transformed by vite-plugin-solid; vue-tsc JSX types conflict.
import { render } from "solid-js/web"
import type { JsonFormsPreviewProps, PreviewMountHandle } from "../types"
import { SolidVanillaPreview } from "./SolidVanillaPreview"
import solidCss from "./solid.css?inline"

function ensureTheme() {
  const id = "jfs-pg-solid-vanilla-theme"
  if (document.getElementById(id)) return
  const style = document.createElement("style")
  style.id = id
  style.textContent = solidCss
  document.head.appendChild(style)
}

export function mountSolidVanilla(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  ensureTheme()
  el.classList.add("jfs-pg-solid-vanilla-host")

  let current = props
  let dispose: (() => void) | undefined

  const remount = () => {
    dispose?.()
    el.replaceChildren()
    dispose = render(() => <SolidVanillaPreview {...current} />, el)
  }
  remount()

  return {
    update(next) {
      current = next
      remount()
    },
    destroy() {
      dispose?.()
      dispose = undefined
      el.classList.remove("jfs-pg-solid-vanilla-host")
      el.replaceChildren()
    },
  }
}
