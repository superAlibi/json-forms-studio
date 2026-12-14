import { defineComponent, h, markRaw, type Component } from "vue"
import {
  defineRender,
  isSlot,
  rankWith,
  schemaFormatIs,
  schemaTypeIs,
  uiSchemaIsControl,
  type DesignerRendererEntry,
} from "@jfs/vue-nuxt"
import { fileRefProps } from "@jfs/jsonforms-nuxt"
import PropsSchemaOptions from "./PropsSchemaOptions.vue"

/**
 * file-ref Advanced options: generic JSON Forms consumer of `fileRefProps`
 * (propsSchema → uiSchema.options). No hand-written option fields.
 */
const FileRefPropsSchemaOptions = defineComponent({
  name: "FileRefPropsSchemaOptions",
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () =>
      h(PropsSchemaOptions as Component, {
        ...(attrs as Record<string, unknown>),
        propsSchema: fileRefProps,
      })
  },
})

export const fileRefOptionsRenderer: DesignerRendererEntry<Component> =
  defineRender({
    name: "file-ref-options",
    renderer: markRaw(FileRefPropsSchemaOptions) as Component,
    tester: rankWith(
      10,
      isSlot("options"),
      uiSchemaIsControl(),
      schemaTypeIs("string"),
      schemaFormatIs("file-ref"),
    ),
  })
