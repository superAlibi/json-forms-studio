import { markRaw } from "vue"
import {
  and,
  isBooleanControl,
  isControl,
  isEnumControl,
  isIntegerControl,
  isNumberControl,
  isOneOfEnumControl,
  isStringControl,
  or,
  rankWith,
  schemaMatches,
  uiTypeIs,
  type JsonFormsRendererRegistryEntry,
} from "@jsonforms/core"
import StringControl from "./controls/string/StringControl.vue"
import NumberControl from "./controls/number/NumberControl.vue"
import BooleanControl from "./controls/boolean/BooleanControl.vue"
import EnumControl from "./controls/enum/EnumControl.vue"
import FileRefControl from "./controls/file-ref/FileRefControl.vue"
import ArrayControl from "./controls/array/ArrayControl.vue"
import UnknownControl from "./controls/unknown/UnknownControl.vue"
import LayoutRenderer from "./layouts/LayoutRenderer.vue"

const isFileRefControl = and(
  isStringControl,
  schemaMatches(
    (schema) => schema.format === "file-ref",
  ),
)

/**
 * JSON Forms renderer registry for this Nuxt UI component library.
 * Owns tester ranking / overrides for the library's controls.
 * The file-ref renderer outranks the plain string control and passes
 * serializable `uiSchema.options` (maxUploads, presentation, drag, OCR, …)
 * into FileRefField.
 */
export const nuxtUiRenderers: JsonFormsRendererRegistryEntry[] = [
  {
    tester: rankWith(1, uiTypeIs("VerticalLayout")),
    renderer: markRaw(LayoutRenderer),
  },
  {
    tester: rankWith(1, uiTypeIs("HorizontalLayout")),
    renderer: markRaw(LayoutRenderer),
  },
  {
    tester: rankWith(1, uiTypeIs("Group")),
    renderer: markRaw(LayoutRenderer),
  },
  {
    tester: rankWith(6, isFileRefControl),
    renderer: markRaw(FileRefControl),
  },
  {
    // Prefer oneOf { const, title } enums; keep bare `enum` as fallback.
    tester: rankWith(3, or(isOneOfEnumControl, isEnumControl)),
    renderer: markRaw(EnumControl),
  },
  {
    tester: rankWith(2, isStringControl),
    renderer: markRaw(StringControl),
  },
  {
    tester: rankWith(2, or(isNumberControl, isIntegerControl)),
    renderer: markRaw(NumberControl),
  },
  {
    tester: rankWith(2, isBooleanControl),
    renderer: markRaw(BooleanControl),
  },
  {
    tester: rankWith(
      2,
      schemaMatches((schema) => schema.type === "array"),
    ),
    renderer: markRaw(ArrayControl),
  },
  {
    tester: rankWith(1, isControl),
    renderer: markRaw(UnknownControl),
  },
]
