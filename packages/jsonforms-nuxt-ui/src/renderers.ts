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
 * JSON Forms adapter renderer set (Nuxt UI).
 * Owns tester ranking / overrides. Business controls such as
 * `@jfs/control-file-ref-nuxt-ui` supply UI + propsSchema only — no tester.
 * The file-ref renderer outranks the plain string control and passes
 * `uiSchema.options` (e.g. maxUploads) into the control component.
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
