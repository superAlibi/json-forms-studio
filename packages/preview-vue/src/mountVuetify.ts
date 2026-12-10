import { createApp, h, reactive } from "vue"
import { createVuetify } from "vuetify"
import * as components from "vuetify/components"
import * as directives from "vuetify/directives"
import { VTimePicker } from "vuetify/labs/VTimePicker"
import vuetifyCss from "vuetify/styles?inline"
import { vuetifyRenderers } from "@jsonforms/vue-vuetify"
import type {
  JsonFormsPreviewProps,
  PreviewMountHandle,
} from "@jfs/preview-registry"
import PreviewForm from "./PreviewForm.vue"

const renderers = [...vuetifyRenderers]
const STYLE_ID = "jfs-preview-vue-vuetify-styles"

function injectVuetifyStyles() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement("style")
  style.id = STYLE_ID
  style.setAttribute("data-jfs-preview", "vue-vuetify")
  style.textContent = vuetifyCss
  document.head.appendChild(style)
}

function removeVuetifyStyles() {
  document.getElementById(STYLE_ID)?.remove()
}

export function mountVueVuetify(
  el: HTMLElement,
  props: JsonFormsPreviewProps,
): PreviewMountHandle {
  const state = reactive({
    schema: props.schema,
    uischema: props.uischema,
    data: props.data,
  })
  let onChange = props.onChange

  injectVuetifyStyles()
  el.classList.add("jfs-preview-vue-vuetify")

  const vuetify = createVuetify({
    components: {
      ...components,
      VTimePicker,
    },
    directives,
    theme: { defaultTheme: "light" },
  })

  const app = createApp({
    setup() {
      return () =>
        h(
          "div",
          { class: "v-application v-theme--light" },
          h(PreviewForm, {
            schema: state.schema,
            uischema: state.uischema,
            data: state.data,
            renderers,
            onChange: (data: Record<string, unknown>) => {
              state.data = data
              onChange?.(data)
            },
          }),
        )
    },
  })
  app.use(vuetify)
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
      el.classList.remove("jfs-preview-vue-vuetify")
      el.replaceChildren()
      removeVuetifyStyles()
    },
  }
}
