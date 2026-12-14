import { markRaw, type Component } from "vue"
import {
  defineOptionsRender,
  isSlot,
  rankWith,
  schemaFormatIs,
  schemaTypeIs,
  uiSchemaIsControl,
  type DesignerRendererEntry,
} from "@jsonforms-studio/vue-nuxt"
import { fileRefProps } from "@jsonforms-studio/jsonforms-nuxt"
import PropsSchemaOptions from "./PropsSchemaOptions.vue"

/**
 * file-ref Advanced options: tester + renderer + business `fileRefProps`
 * (propsToSchema) registered together. After the tester matches, the shell
 * injects `propsSchema` into OptionsSlotProps for the generic JSON Forms panel.
 */
export const fileRefOptionsRenderer: DesignerRendererEntry<Component> =
  defineOptionsRender({
    name: "file-ref-options",
    renderer: markRaw(PropsSchemaOptions) as Component,
    propsSchema: fileRefProps,
    tester: rankWith(
      10,
      isSlot("options"),
      uiSchemaIsControl(),
      schemaTypeIs("string"),
      schemaFormatIs("file-ref"),
    ),
  })
