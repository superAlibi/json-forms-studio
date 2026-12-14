<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import { FileRefControl as BusinessFileRefControl } from "@jfs/control-file-ref-nuxt-ui"
import { readMaxUploads } from "@jfs/control-file-ref-nuxt-ui/file-ref"
import { jsonFormsNuxtUiMessages } from "../i18n"
import { useControlBinding } from "../useControl"

/**
 * JSON Forms adapter renderer for `format: "file-ref"`.
 * Owns JSON Forms binding; delegates UI to `@jfs/control-file-ref-nuxt-ui`.
 * Tester ranking lives in `renderers.ts` (adapter package), not the control.
 */
export default defineComponent({
  name: "NuxtUiFileRefControl",
  components: {
    BusinessFileRefControl,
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
      }
    },
    maxUploads(): number {
      return readMaxUploads(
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
  <BusinessFileRefControl
    v-if="control"
    :model-value="modelValue"
    :label="control.label"
    :description="control.description"
    :error="control.errors || undefined"
    :required="control.required"
    :disabled="!control.enabled"
    :visible="control.visible"
    :path="scopeKey"
    :max-uploads="maxUploads"
    :copy="copy"
    @update:model-value="onUpdate"
  />
</template>
