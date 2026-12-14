<script lang="ts">
import { computed, defineComponent, ref, watch, type PropType } from "vue"
import { cn } from "./cn"
import type { FileRefControlCopy } from "./copy"
import { parseFileRefs, serializeFileRefs } from "./fileRef"

type Notice =
  | { kind: "kept"; count: number }
  | { kind: "limit"; count: number }
  | { kind: "exceeded"; added: number; rejected: number; max: number }

const defaultCopy: FileRefControlCopy = {
  maxFiles: "Max files",
  remove: "Remove",
  uploadStubHint:
    "Upload is stubbed. Selected names are stored as local file references.",
  noticeKeptOne:
    "Kept the first {count} file reference after maxUploads changed.",
  noticeKeptMany:
    "Kept the first {count} file references after maxUploads changed.",
  noticeLimitOne: "This field accepts at most {count} file.",
  noticeLimitMany: "This field accepts at most {count} files.",
  noticeExceededOne:
    "Added {added}; {rejected} file exceeded maxUploads {max}.",
  noticeExceededMany:
    "Added {added}; {rejected} files exceeded maxUploads {max}.",
}

function formatMessage(
  template: string,
  params: Record<string, string | number>,
): string {
  let text = template
  for (const [name, value] of Object.entries(params)) {
    text = text.split(`{${name}}`).join(String(value))
  }
  return text
}

/**
 * Nuxt UI business control for string path / file-ref values.
 * Exports no JSON Forms tester — adapters register renderers that pass
 * `uiSchema.options` into these props.
 */
export default defineComponent({
  name: "JfsFileRefControl",
  props: {
    modelValue: { type: String, default: undefined },
    label: { type: String, default: undefined },
    description: { type: String, default: undefined },
    error: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
    path: { type: String, default: "file-ref" },
    maxUploads: { type: Number, default: 1 },
    copy: {
      type: Object as PropType<Partial<FileRefControlCopy>>,
      default: undefined,
    },
  },
  emits: {
    "update:modelValue": (_value: string | undefined) => true,
  },
  setup(props, { emit }) {
    const notice = ref<Notice | null>(null)

    const resolvedCopy = computed<FileRefControlCopy>(() => ({
      ...defaultCopy,
      ...(props.copy ?? {}),
    }))

    const maxUploads = computed(() => {
      const raw = props.maxUploads
      if (typeof raw === "number" && Number.isFinite(raw) && raw >= 1) {
        return Math.floor(raw)
      }
      return 1
    })

    const refs = computed(() => parseFileRefs(props.modelValue))
    const atLimit = computed(() => refs.value.length >= maxUploads.value)
    const panelClass = computed(() =>
      cn("space-y-2 rounded-md border border-default bg-elevated/40 p-3"),
    )

    const noticeText = computed(() => {
      const current = notice.value
      if (!current) return ""
      const copy = resolvedCopy.value
      if (current.kind === "kept") {
        return formatMessage(
          current.count === 1 ? copy.noticeKeptOne : copy.noticeKeptMany,
          { count: current.count },
        )
      }
      if (current.kind === "limit") {
        return formatMessage(
          current.count === 1 ? copy.noticeLimitOne : copy.noticeLimitMany,
          { count: current.count },
        )
      }
      return formatMessage(
        current.rejected === 1
          ? copy.noticeExceededOne
          : copy.noticeExceededMany,
        {
          added: current.added,
          rejected: current.rejected,
          max: current.max,
        },
      )
    })

    watch(maxUploads, (next) => {
      if (refs.value.length > next) {
        emit(
          "update:modelValue",
          serializeFileRefs(refs.value, next) || undefined,
        )
        notice.value = { kind: "kept", count: next }
      }
    })

    function onPick(event: Event) {
      const input = event.target as HTMLInputElement
      const files = Array.from(input.files ?? [])
      input.value = ""
      if (files.length === 0) return
      const room = Math.max(0, maxUploads.value - refs.value.length)
      if (room === 0) {
        notice.value = { kind: "limit", count: maxUploads.value }
        return
      }
      const accepted = files.slice(0, room).map((file) => `local:${file.name}`)
      const rejected = files.length - accepted.length
      const next = [...refs.value, ...accepted]
      emit("update:modelValue", serializeFileRefs(next, maxUploads.value))
      notice.value =
        rejected > 0
          ? {
              kind: "exceeded",
              added: accepted.length,
              rejected,
              max: maxUploads.value,
            }
          : null
    }

    function removeAt(index: number) {
      const next = refs.value.filter((_, i) => i !== index)
      emit(
        "update:modelValue",
        next.length === 0
          ? undefined
          : serializeFileRefs(next, maxUploads.value),
      )
      notice.value = null
    }

    return {
      noticeText,
      resolvedCopy,
      maxUploads,
      refs,
      atLimit,
      panelClass,
      onPick,
      removeAt,
    }
  },
})
</script>

<template>
  <UFormField
    v-if="visible"
    :label="label"
    :required="required"
    :description="description"
    :error="error || undefined"
    class="w-full"
    data-testid="file-ref-control"
    :data-max-uploads="String(maxUploads)"
    :data-path="path"
  >
    <div :class="panelClass">
      <div class="flex items-center justify-between gap-2 text-xs text-muted">
        <span data-testid="file-ref-limit-label">
          {{ resolvedCopy.maxFiles }}: {{ maxUploads }}
        </span>
        <span data-testid="file-ref-count">
          {{ refs.length }} / {{ maxUploads }}
        </span>
      </div>
      <input
        :id="`file-ref-${path}`"
        type="file"
        class="block w-full text-sm"
        :multiple="maxUploads > 1"
        :disabled="disabled || atLimit"
        data-testid="file-ref-input"
        @change="onPick"
      />
      <p class="text-[11px] text-muted" data-testid="file-ref-upload-hint">
        {{ resolvedCopy.uploadStubHint }}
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
            :disabled="disabled"
            @click="removeAt(index)"
          >
            {{ resolvedCopy.remove }}
          </UButton>
        </li>
      </ul>
      <p
        v-if="noticeText"
        class="text-xs text-warning"
        data-testid="file-ref-notice"
      >
        {{ noticeText }}
      </p>
    </div>
  </UFormField>
</template>
