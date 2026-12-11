<script setup lang="ts">
import { computed } from "vue"
import type { ControlNode, OptionsSlotProps } from "@jfs/core"
import { usePlaygroundI18n } from "../../i18n/usePlaygroundI18n"

const props = defineProps<OptionsSlotProps>()
const { messages } = usePlaygroundI18n()

const control = computed(() =>
  props.uiSchema?.type === "Control" ? (props.uiSchema as ControlNode) : null,
)

const format = computed(() => {
  const value = props.jsonSchema?.format
  return typeof value === "string" ? value : ""
})

const schemaType = computed(() => {
  const value = props.jsonSchema?.type
  return typeof value === "string" ? value : ""
})

const maxUploads = computed(() => {
  const raw = control.value?.options?.maxUploads
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 1
})

function onMaxUploads(value: string | number) {
  const path = props.selection
  if (!path || !control.value) return
  const parsed = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(parsed)) return
  const next = Math.max(1, Math.min(20, Math.round(parsed)))
  props.onUpdateControl(path, { options: { maxUploads: next } })
}
</script>

<template>
  <div class="w-full space-y-3" data-testid="file-ref-options">
    <p class="text-xs text-muted">
      {{ messages.resolvedSchema }}:
      <span class="font-mono" data-testid="file-ref-schema-type">{{
        schemaType || "—"
      }}</span>
      · {{ messages.formatLabel }}
      <span class="font-mono" data-testid="file-ref-schema-format">{{
        format || "—"
      }}</span>
    </p>
    <p class="text-xs text-muted font-mono break-all" data-testid="file-ref-scope">
      {{ control?.scope ?? "—" }}
    </p>
    <UFormField
      :label="messages.maxUploadCount"
      :description="messages.maxUploadCountHint"
      class="w-full"
    >
      <UInput
        type="number"
        :min="1"
        :max="20"
        :model-value="maxUploads"
        class="w-full"
        data-testid="file-ref-max-uploads"
        @update:model-value="onMaxUploads"
      />
    </UFormField>
    <p class="text-[11px] text-muted">
      {{ messages.currentMaxUploads }}:
      <span class="font-mono" data-testid="file-ref-max-uploads-value">{{
        maxUploads
      }}</span>
    </p>
  </div>
</template>
