import { createApp, h, reactive } from "vue"
import { vanillaRenderers } from "@jsonforms/vue-vanilla"
import "@jsonforms/vue-vanilla/vanilla.css"
import type {
  JsonFormsPreviewProps,
  PreviewMountHandle,
} from "@jfs/preview-registry"
import PreviewForm from "./PreviewForm.vue"
import vanillaThemeCss from "./vanilla.css?inline"

function ensureVanillaTheme() {
  const id = "jfs-preview-vue-vanilla-theme"
  if (document.getElementById(id)) return
  const style = document.createElement("style")
  style.id = id
  style.textContent = vanillaThemeCss
  document.head.appendChild(style)
}

const renderers = [...vanillaRenderers]

export function mountVueVanilla(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  const state = reactive({
    schema: props.schema,
    uischema: props.uischema,
    data: props.data,
  })
  let onChange = props.onChange

  ensureVanillaTheme()
  el.classList.add("jfs-preview-vue-vanilla")

  const app = createApp({
    setup() {
      return () =>
        h(PreviewForm, {
          schema: state.schema,
          uischema: state.uischema,
          data: state.data,
          renderers,
          onChange: (data: Record<string, unknown>) => {
            state.data = data
            onChange?.(data)
          },
        })
    },
  })
  app.mount(el)

  return {
    update(next) {
      state.schema = next.schema
      state.uischema = next.uischema
      state.data = next.data
      onChange = next.onChange
    },
    destroy() {
      app.unmount()
      el.classList.remove("jfs-preview-vue-vanilla")
      el.replaceChildren()
    },
  }
}
