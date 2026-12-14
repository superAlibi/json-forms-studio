<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { jsonFormsNuxtUiMessages } from "../../i18n"
import { readFileRefOptions, useControlBinding } from "../../useControl"
import FileRefField from "./FileRefField.vue"

/**
 * JSON Forms renderer for `format: "file-ref"` inside this UI library.
 * Tester ranking lives in `renderers.ts`. UI is `FileRefField`.
 * Reads serializable `uiSchema.options` from propsSchema (`fileRefProps`).
 */
export default defineComponent({
  name: "NuxtUiFileRefControl",
  components: {
    FileRefField,
  },
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  computed: {
    copy() {
      const messages = jsonFormsNuxtUiMessages.value
      return {
        maxFiles: messages.maxFiles,
        remove: messages.remove,
        uploadStubHint: messages.uploadStubHint,
        noticeKeptOne: messages.noticeKeptOne,
        noticeKeptMany: messages.noticeKeptMany,
        noticeLimitOne: messages.noticeLimitOne,
        noticeLimitMany: messages.noticeLimitMany,
        noticeExceededOne: messages.noticeExceededOne,
        noticeExceededMany: messages.noticeExceededMany,
        dropHint: messages.dropHint,
        ocrBadge: messages.ocrBadge,
        emptyCardHint: messages.emptyCardHint,
        reorderHint: messages.reorderHint,
        previewStub: messages.previewStub,
      }
    },
    fileRefOptions() {
      return readFileRefOptions(
        this.control?.uischema?.options as Record<string, unknown> | undefined,
      )
    },
    modelValue(): string | undefined {
      const data = this.control?.data
      return typeof data === "string" ? data : undefined
    },
    scopeKey(): string {
      return String(this.control?.path ?? "file-ref")
    },
  },
  methods: {
    onUpdate(value: string | undefined) {
      this.handleChange(this.control.path, value)
    },
  },
})
</script>

<template>
  <FileRefField
    v-if="control"
    :model-value="modelValue"
    :label="control.label"
    :description="control.description"
    :error="control.errors || undefined"
    :required="control.required"
    :disabled="!control.enabled"
    :visible="control.visible"
    :path="scopeKey"
    :max-uploads="fileRefOptions.maxUploads"
    :presentation="fileRefOptions.presentation"
    :drag-enabled="fileRefOptions.dragEnabled"
    :ocr-enabled="fileRefOptions.ocrEnabled"
    :ocr-language="fileRefOptions.ocrLanguage"
    :card-aspect="fileRefOptions.cardAspect"
    :accept="fileRefOptions.accept"
    :show-preview="fileRefOptions.showPreview"
    :copy="copy"
    @update:model-value="onUpdate"
  />
</template>
