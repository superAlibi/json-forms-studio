import { createApp, h, reactive, ref } from "vue"
import { createVuetify } from "vuetify"
import * as components from "vuetify/components"
import * as directives from "vuetify/directives"
import { VTimePicker } from "vuetify/labs/VTimePicker"
import vuetifyCss from "vuetify/styles?inline"
import { vuetifyRenderers } from "@jsonforms/vue-vuetify"
import type { JsonFormsPreviewProps, PreviewMountHandle } from "../types"
import { isDocumentDark, subscribeDocumentDark } from "../documentTheme"
import PreviewForm from "./PreviewForm.vue"

const renderers = [...vuetifyRenderers]
const STYLE_ID = "jfs-pg-vue-vuetify-styles"
const THEME_STYLE_ID = "jfs-pg-vue-vuetify-theme"

function injectStyles() {
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style")
    style.id = STYLE_ID
    style.textContent = vuetifyCss
    document.head.appendChild(style)
  }
  if (!document.getElementById(THEME_STYLE_ID)) {
    const style = document.createElement("style")
    style.id = THEME_STYLE_ID
    style.textContent = `
.jfs-pg-vue-vuetify {
  color: var(--ui-text, #3f3f46);
  color-scheme: inherit;
}
.jfs-pg-vue-vuetify .v-application {
  background: transparent !important;
  color: inherit;
}
`
    document.head.appendChild(style)
  }
}

function removeStyles() {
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
  const dark = ref(isDocumentDark())

  injectStyles()
  el.classList.add("jfs-pg-vue-vuetify")

  const vuetify = createVuetify({
    components: { ...components, VTimePicker },
    directives,
    theme: { defaultTheme: dark.value ? "dark" : "light" },
  })

  const stopTheme = subscribeDocumentDark((next) => {
    dark.value = next
    vuetify.theme.global.name.value = next ? "dark" : "light"
  })

  const app = createApp({
    setup() {
      return () =>
        h(
          "div",
          {
            class: [
              "v-application",
              dark.value ? "v-theme--dark" : "v-theme--light",
            ],
          },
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
      stopTheme()
      app.unmount()
      el.classList.remove("jfs-pg-vue-vuetify")
      el.replaceChildren()
      removeStyles()
    },
  }
}
