<script setup lang="ts">
import { computed } from "vue"
import type { ControlNode, OptionsSlotProps } from "@jfs/core"
import {
  coerceOptionInput,
  listOptionFields,
  readOptionValue,
} from "@jfs/props-schema/options"
import { propsSchema } from "@jfs/control-file-ref-nuxt-ui/props-schema"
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

/**
 * Designer options fields come from the control package's build-generated
 * propsSchema — not a hand-written form. Values write into uiSchema.options.
 */
const optionFields = computed(() => listOptionFields(propsSchema))

const optionValues = computed(() => {
  const options = (control.value?.options ?? {}) as Record<string, unknown>
  const values: Record<string, unknown> = {}
  for (const field of optionFields.value) {
    values[field.key] = readOptionValue(options, field.key, field.property)
  }
  return values
})

function fieldLabel(key: string): string {
  if (key === "maxUploads") return messages.value.maxUploadCount
  return key
}

function fieldHint(key: string, fallback?: string): string {
  if (key === "maxUploads") return messages.value.maxUploadCountHint
  return fallback ?? ""
}

function onOptionInput(key: string, value: string | number | boolean) {
  const path = props.selection
  const field = optionFields.value.find((entry) => entry.key === key)
  if (!path || !control.value || !field) return
  const next = coerceOptionInput(field.property, value)
  if (next === undefined) return
  props.onUpdateControl(path, {
    options: {
      ...(control.value.options ?? {}),
      [key]: next,
    },
  })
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
    <p class="text-[11px] text-muted font-mono" data-testid="file-ref-props-schema-title">
      propsSchema: {{ propsSchema.title }}
    </p>
    <template v-for="field in optionFields" :key="field.key">
      <UFormField
        v-if="field.property.type === 'number' || field.property.type === 'integer'"
        :label="fieldLabel(field.key)"
        :description="fieldHint(field.key, field.property.description)"
        class="w-full"
      >
        <UInput
          type="number"
          :min="field.property.minimum"
          :max="field.property.maximum"
          :model-value="optionValues[field.key] as number"
          class="w-full"
          :data-testid="
            field.key === 'maxUploads'
              ? 'file-ref-max-uploads'
              : `file-ref-option-${field.key}`
          "
          @update:model-value="onOptionInput(field.key, $event as string | number)"
        />
      </UFormField>
      <UFormField
        v-else-if="field.property.type === 'boolean'"
        :label="fieldLabel(field.key)"
        :description="fieldHint(field.key, field.property.description)"
        class="w-full"
      >
        <UCheckbox
          :model-value="Boolean(optionValues[field.key])"
          :data-testid="`file-ref-option-${field.key}`"
          @update:model-value="onOptionInput(field.key, $event as boolean)"
        />
      </UFormField>
      <UFormField
        v-else
        :label="fieldLabel(field.key)"
        :description="fieldHint(field.key, field.property.description)"
        class="w-full"
      >
        <UInput
          :model-value="String(optionValues[field.key] ?? '')"
          class="w-full"
          :data-testid="`file-ref-option-${field.key}`"
          @update:model-value="onOptionInput(field.key, $event as string | number)"
        />
      </UFormField>
    </template>
    <p class="text-[11px] text-muted">
      {{ messages.currentMaxUploads }}:
      <span class="font-mono" data-testid="file-ref-max-uploads-value">{{
        optionValues.maxUploads ?? 1
      }}</span>
    </p>
  </div>
</template>
