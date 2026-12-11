import { markRaw, type Component } from "vue"
import {
  defineRender,
  isSlot,
  rankWith,
  schemaFormatIs,
  schemaTypeIs,
  uiSchemaIsControl,
  type DesignerRendererEntry,
} from "@jfs/vue-nuxt-ui"
import FileRefOptions from "./FileRefOptions.vue"

/**
 * Replace Advanced options when the selected Control resolves to a string
 * whose format is `file-ref`. Tester and renderer props both receive the
 * selected uiSchema plus the resolved jsonSchema (ADR-0013).
 */
export const fileRefOptionsRenderer: DesignerRendererEntry<Component> =
  defineRender({
    name: "file-ref-options",
    renderer: markRaw(FileRefOptions) as Component,
    tester: rankWith(
      10,
      isSlot("options"),
      uiSchemaIsControl(),
      schemaTypeIs("string"),
      schemaFormatIs("file-ref"),
    ),
  })
