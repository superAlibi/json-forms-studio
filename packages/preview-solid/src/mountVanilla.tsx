import { createSignal } from "solid-js"
import { render } from "solid-js/web"
import type {
  JsonFormsPreviewProps,
  PreviewMountHandle,
} from "@jfs/preview-registry"
import { SolidPreviewForm } from "./SolidPreviewForm"
import solidThemeCss from "./styles.css?inline"

function ensureSolidTheme() {
  const id = "jfs-preview-solid-vanilla-theme"
  if (document.getElementById(id)) return
  const style = document.createElement("style")
  style.id = id
  style.textContent = solidThemeCss
  document.head.appendChild(style)
}

export function mountSolidVanilla(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  const [schema, setSchema] = createSignal(props.schema)
  const [uischema, setUischema] = createSignal(props.uischema)
  const [data, setData] = createSignal(props.data)
  let onChange = props.onChange

  ensureSolidTheme()
  el.classList.add("jfs-preview-solid-host")

  const dispose = render(
    () => (
      <SolidPreviewForm
        schema={schema()}
        uischema={uischema()}
        data={data()}
        setData={setData}
        onChange={(next) => onChange?.(next)}
      />
    ),
    el,
  )

  return {
    update(next) {
      setSchema(next.schema)
      setUischema(next.uischema)
      setData(next.data)
      onChange = next.onChange
    },
    destroy() {
      dispose()
      el.classList.remove("jfs-preview-solid-host")
      el.replaceChildren()
    },
  }
}
