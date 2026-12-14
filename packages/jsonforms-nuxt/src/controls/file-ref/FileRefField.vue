<script lang="ts">
import { computed, defineComponent, ref, watch, type PropType } from "vue"
import { cn } from "../../cn"
import type { FileRefControlCopy } from "./fileRefCopy"
import type { FileRefResolvedOptions } from "../../fileRef"
import {
  parseFileRefs,
  reorderFileRefs,
  serializeFileRefs,
} from "../../fileRef"
import { resolveEnumOptionLabel } from "../../i18n"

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
  dropHint: "Drop files here, or choose below.",
  ocrBadge: "OCR",
  emptyCardHint: "Add a document for OCR",
  reorderHint: "Drag to reorder",
  previewStub: "Preview",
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
 * Nuxt UI field for string path / file-ref values (library component).
 * OCR-oriented card UI with optional drag add/reorder.
 * JSON Forms tester / binding live in FileRefControl.vue.
 */
export default defineComponent({
  name: "NuxtUiFileRefField",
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
    presentation: {
      type: String as PropType<FileRefResolvedOptions["presentation"]>,
      default: "card",
    },
    dragEnabled: { type: Boolean, default: true },
    ocrEnabled: { type: Boolean, default: true },
    ocrLanguage: {
      type: String as PropType<FileRefResolvedOptions["ocrLanguage"]>,
      default: "auto",
    },
    cardAspect: {
      type: String as PropType<FileRefResolvedOptions["cardAspect"]>,
      default: "id-card",
    },
    accept: { type: String, default: "image/*,application/pdf" },
    showPreview: { type: Boolean, default: true },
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
    const draggingOver = ref(false)
    const dragFromIndex = ref<number | null>(null)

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

    const isCard = computed(() => props.presentation !== "list")
    const refs = computed(() => parseFileRefs(props.modelValue))
    const atLimit = computed(() => refs.value.length >= maxUploads.value)

    const panelClass = computed(() =>
      cn(
        "space-y-2 rounded-md border border-default bg-elevated/40 p-3",
        props.dragEnabled && draggingOver.value && "border-primary bg-primary/5",
      ),
    )

    const cardAspectClass = computed(() => {
      switch (props.cardAspect) {
        case "a4":
          return "aspect-[210/297]"
        case "auto":
          return "aspect-video"
        case "id-card":
        default:
          return "aspect-[85.6/54]"
      }
    })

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

    function commitRefs(next: string[], rejected = 0, added = 0) {
      emit("update:modelValue", serializeFileRefs(next, maxUploads.value) || undefined)
      notice.value =
        rejected > 0
          ? {
              kind: "exceeded",
              added,
              rejected,
              max: maxUploads.value,
            }
          : null
    }

    function addFiles(files: File[]) {
      if (files.length === 0) return
      const room = Math.max(0, maxUploads.value - refs.value.length)
      if (room === 0) {
        notice.value = { kind: "limit", count: maxUploads.value }
        return
      }
      const accepted = files.slice(0, room).map((file) => `local:${file.name}`)
      const rejected = files.length - accepted.length
      commitRefs([...refs.value, ...accepted], rejected, accepted.length)
    }

    function onPick(event: Event) {
      const input = event.target as HTMLInputElement
      const files = Array.from(input.files ?? [])
      input.value = ""
      addFiles(files)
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

    function onDragEnter(event: DragEvent) {
      if (!props.dragEnabled || props.disabled) return
      event.preventDefault()
      draggingOver.value = true
    }

    function onDragOver(event: DragEvent) {
      if (!props.dragEnabled || props.disabled) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy"
      draggingOver.value = true
    }

    function onDragLeave() {
      draggingOver.value = false
    }

    function onDrop(event: DragEvent) {
      if (!props.dragEnabled || props.disabled) return
      event.preventDefault()
      draggingOver.value = false
      const files = Array.from(event.dataTransfer?.files ?? [])
      addFiles(files)
    }

    function onItemDragStart(index: number, event: DragEvent) {
      if (!props.dragEnabled || props.disabled) return
      dragFromIndex.value = index
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move"
        event.dataTransfer.setData("text/plain", String(index))
      }
    }

    function onItemDragOver(event: DragEvent) {
      if (!props.dragEnabled || props.disabled || dragFromIndex.value == null) {
        return
      }
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move"
    }

    function onItemDrop(toIndex: number, event: DragEvent) {
      if (!props.dragEnabled || props.disabled) return
      event.preventDefault()
      event.stopPropagation()
      const from = dragFromIndex.value
      dragFromIndex.value = null
      if (from == null || from === toIndex) return
      const next = reorderFileRefs(refs.value, from, toIndex)
      commitRefs(next)
    }

    function onItemDragEnd() {
      dragFromIndex.value = null
      draggingOver.value = false
    }

    function displayName(refValue: string): string {
      return refValue.startsWith("local:") ? refValue.slice("local:".length) : refValue
    }

    const ocrLanguageLabel = computed(() =>
      resolveEnumOptionLabel(props.ocrLanguage, props.ocrLanguage),
    )

    return {
      cn,
      noticeText,
      resolvedCopy,
      maxUploads,
      refs,
      atLimit,
      isCard,
      panelClass,
      cardAspectClass,
      draggingOver,
      ocrLanguageLabel,
      onPick,
      removeAt,
      onDragEnter,
      onDragOver,
      onDragLeave,
      onDrop,
      onItemDragStart,
      onItemDragOver,
      onItemDrop,
      onItemDragEnd,
      displayName,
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
    :data-presentation="presentation"
    :data-drag-enabled="String(dragEnabled)"
    :data-ocr-enabled="String(ocrEnabled)"
    :data-ocr-language="ocrLanguage"
    :data-card-aspect="cardAspect"
  >
    <div
      :class="panelClass"
      data-testid="file-ref-panel"
      @dragenter="onDragEnter"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <div class="flex flex-wrap items-center gap-2">
          <span data-testid="file-ref-limit-label">
            {{ resolvedCopy.maxFiles }}: {{ maxUploads }}
          </span>
          <span
            v-if="ocrEnabled"
            class="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide bg-primary/10 text-primary"
            data-testid="file-ref-ocr-badge"
          >
            {{ resolvedCopy.ocrBadge }}
            <span class="font-mono normal-case opacity-80">· {{ ocrLanguageLabel }}</span>
          </span>
        </div>
        <span data-testid="file-ref-count">
          {{ refs.length }} / {{ maxUploads }}
        </span>
      </div>

      <p
        v-if="dragEnabled"
        class="text-[11px] text-muted"
        data-testid="file-ref-drop-hint"
      >
        {{ resolvedCopy.dropHint }}
        <span v-if="refs.length > 1"> · {{ resolvedCopy.reorderHint }}</span>
      </p>

      <!-- Card presentation (OCR primary) -->
      <div
        v-if="isCard"
        class="grid grid-cols-1 sm:grid-cols-2 gap-2"
        data-testid="file-ref-card-grid"
      >
        <div
          v-for="(item, index) in refs"
          :key="`${item}-${index}`"
          class="relative rounded-md border border-default bg-default overflow-hidden"
          :class="dragEnabled && !disabled ? 'cursor-grab active:cursor-grabbing' : ''"
          :draggable="dragEnabled && !disabled"
          data-testid="file-ref-card"
          @dragstart="onItemDragStart(index, $event)"
          @dragover="onItemDragOver"
          @drop="onItemDrop(index, $event)"
          @dragend="onItemDragEnd"
        >
          <div
            v-if="showPreview"
            :class="cn('flex items-center justify-center bg-elevated/60 text-[11px] text-muted', cardAspectClass)"
            data-testid="file-ref-card-preview"
          >
            {{ resolvedCopy.previewStub }}
          </div>
          <div class="flex items-center justify-between gap-2 p-2 text-sm">
            <span class="font-mono truncate" :title="item">{{ displayName(item) }}</span>
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              :disabled="disabled"
              data-testid="file-ref-card-remove"
              @click="removeAt(index)"
            >
              {{ resolvedCopy.remove }}
            </UButton>
          </div>
        </div>

        <label
          v-if="!atLimit && !disabled"
          :class="cn(
            'flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-default text-xs text-muted cursor-pointer hover:border-primary hover:text-primary',
            cardAspectClass,
            showPreview ? '' : 'min-h-20 p-3',
          )"
          data-testid="file-ref-empty-card"
        >
          <span>{{ resolvedCopy.emptyCardHint }}</span>
          <input
            :id="`file-ref-card-${path}`"
            type="file"
            class="sr-only"
            :accept="accept || undefined"
            :multiple="maxUploads > 1"
            :disabled="disabled || atLimit"
            data-testid="file-ref-input"
            @change="onPick"
          />
        </label>
      </div>

      <!-- List presentation -->
      <template v-else>
        <input
          :id="`file-ref-${path}`"
          type="file"
          class="block w-full text-sm"
          :accept="accept || undefined"
          :multiple="maxUploads > 1"
          :disabled="disabled || atLimit"
          data-testid="file-ref-input"
          @change="onPick"
        />
        <ul v-if="refs.length" class="space-y-1" data-testid="file-ref-list">
          <li
            v-for="(item, index) in refs"
            :key="`${item}-${index}`"
            class="flex items-center justify-between gap-2 text-sm rounded px-1"
            :class="dragEnabled && !disabled ? 'cursor-grab active:cursor-grabbing' : ''"
            :draggable="dragEnabled && !disabled"
            data-testid="file-ref-list-item"
            @dragstart="onItemDragStart(index, $event)"
            @dragover="onItemDragOver"
            @drop="onItemDrop(index, $event)"
            @dragend="onItemDragEnd"
          >
            <span class="font-mono truncate">{{ displayName(item) }}</span>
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
      </template>

      <p class="text-[11px] text-muted" data-testid="file-ref-upload-hint">
        {{ resolvedCopy.uploadStubHint }}
      </p>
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
