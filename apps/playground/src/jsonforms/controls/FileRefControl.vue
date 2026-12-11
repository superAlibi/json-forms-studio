<script lang="ts">
import { defineComponent } from "vue"
import { rendererProps } from "@jsonforms/vue"
import type { ControlElement } from "@jsonforms/core"
import {
  parseFileRefs,
  readMaxUploads,
  serializeFileRefs,
  useControlBinding,
} from "../useControl"

/**
 * Renders string controls whose schema format is `file-ref`.
 * Reads `options.maxUploads` from the control ui-schema.
 *
 * Upload is stubbed: chosen files stay in the browser as `local:` references
 * (file name). Nothing is sent to a server.
 */
export default defineComponent({
  name: "NuxtUiFileRefControl",
  props: {
    ...rendererProps<ControlElement>(),
  },
  setup(props) {
    return useControlBinding(props as unknown as Record<string, unknown>)
  },
  data() {
    return {
      notice: "",
    }
  },
  computed: {
    maxUploads(): number {
      return readMaxUploads(this.control?.uischema)
    },
    refs(): string[] {
      return parseFileRefs(this.control?.data)
    },
    atLimit(): boolean {
      return this.refs.length >= this.maxUploads
    },
    scopeKey(): string {
      return String(this.control?.path ?? "file-ref")
    },
  },
  watch: {
    maxUploads(next: number) {
      if (this.refs.length > next) {
        this.handleChange(
          this.control.path,
          serializeFileRefs(this.refs, next) || undefined,
        )
        this.notice = `Kept the first ${next} file reference${next === 1 ? "" : "s"} after maxUploads changed.`
      }
    },
  },
  methods: {
    onPick(event: Event) {
      const input = event.target as HTMLInputElement
      const files = Array.from(input.files ?? [])
      input.value = ""
      if (files.length === 0) return
      const room = Math.max(0, this.maxUploads - this.refs.length)
      if (room === 0) {
        this.notice = `This field accepts at most ${this.maxUploads} file${this.maxUploads === 1 ? "" : "s"}.`
        return
      }
      const accepted = files.slice(0, room).map((file) => `local:${file.name}`)
      const rejected = files.length - accepted.length
      const next = [...this.refs, ...accepted]
      this.handleChange(
        this.control.path,
        serializeFileRefs(next, this.maxUploads),
      )
      this.notice =
        rejected > 0
          ? `Added ${accepted.length}; ${rejected} file${rejected === 1 ? "" : "s"} exceeded maxUploads ${this.maxUploads}.`
          : ""
    },
    removeAt(index: number) {
      const next = this.refs.filter((_, i) => i !== index)
      this.handleChange(
        this.control.path,
        next.length === 0 ? undefined : serializeFileRefs(next, this.maxUploads),
      )
      this.notice = ""
    },
  },
})
</script>

<template>
  <UFormField
    v-if="control.visible"
    :label="control.label"
    :required="control.required"
    :description="control.description"
    :error="control.errors || undefined"
    class="w-full"
    data-testid="file-ref-control"
    :data-max-uploads="String(maxUploads)"
    :data-path="scopeKey"
  >
    <div class="space-y-2 rounded-md border border-default bg-elevated/40 p-3">
      <div class="flex items-center justify-between gap-2 text-xs text-muted">
        <span data-testid="file-ref-limit-label">
          Max files: {{ maxUploads }}
        </span>
        <span data-testid="file-ref-count">
          {{ refs.length }} / {{ maxUploads }}
        </span>
      </div>
      <input
        :id="`file-ref-${scopeKey}`"
        type="file"
        class="block w-full text-sm"
        :multiple="maxUploads > 1"
        :disabled="!control.enabled || atLimit"
        data-testid="file-ref-input"
        @change="onPick"
      />
      <p class="text-[11px] text-muted">
        Upload is stubbed. Selected names are stored as local file references.
      </p>
      <ul v-if="refs.length" class="space-y-1" data-testid="file-ref-list">
        <li
          v-for="(item, index) in refs"
          :key="`${item}-${index}`"
          class="flex items-center justify-between gap-2 text-sm"
        >
          <span class="font-mono truncate">{{ item }}</span>
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            :disabled="!control.enabled"
            @click="removeAt(index)"
          >
            Remove
          </UButton>
        </li>
      </ul>
      <p
        v-if="notice"
        class="text-xs text-warning"
        data-testid="file-ref-notice"
      >
        {{ notice }}
      </p>
    </div>
  </UFormField>
</template>
