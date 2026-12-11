import { markRaw } from "vue"
import {
  and,
  isBooleanControl,
  isControl,
  isEnumControl,
  isIntegerControl,
  isNumberControl,
  isStringControl,
  or,
  rankWith,
  schemaMatches,
  uiTypeIs,
  type JsonFormsRendererRegistryEntry,
} from "@jsonforms/core"
import StringControl from "./controls/StringControl.vue"
import NumberControl from "./controls/NumberControl.vue"
import BooleanControl from "./controls/BooleanControl.vue"
import EnumControl from "./controls/EnumControl.vue"
import FileRefControl from "./controls/FileRefControl.vue"
import ArrayControl from "./controls/ArrayControl.vue"
import UnknownControl from "./controls/UnknownControl.vue"
import LayoutRenderer from "./layouts/LayoutRenderer.vue"

const isFileRefControl = and(
  isStringControl,
  schemaMatches(
    (schema) => schema.format === "file-ref",
  ),
)

/**
 * Custom JSON Forms renderer set that paints controls with Nuxt UI.
 * The file-ref renderer outranks the plain string control and reads
 * `format: file-ref` plus `options.maxUploads`.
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
    tester: rankWith(3, isEnumControl),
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
