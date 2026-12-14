<script setup lang="ts">
import { computed, ref, watch } from "vue"
import type { Step, StepPatch } from "@jsonforms-studio/core"
import { useTranslation } from "@jsonforms-studio/vue"

const open = defineModel<boolean>("open", { default: false })

const props = defineProps<{
  step: Step | undefined
}>()

const emit = defineEmits<{
  save: [patch: StepPatch]
}>()

const t = useTranslation()

/** reka-ui SelectItem rejects empty-string values — use a sentinel for "no icon". */
const ICON_NONE = "__none__"

const STEP_ICONS = computed(() => [
  { label: t.value.stepIconNone, value: ICON_NONE },
  { label: "User", value: "i-lucide-user" },
  { label: "Users", value: "i-lucide-users" },
  { label: "Home", value: "i-lucide-home" },
  { label: "Building", value: "i-lucide-building-2" },
  { label: "Map pin", value: "i-lucide-map-pin" },
  { label: "Mail", value: "i-lucide-mail" },
  { label: "Phone", value: "i-lucide-phone" },
  { label: "Credit card", value: "i-lucide-credit-card" },
  { label: "File", value: "i-lucide-file-text" },
  { label: "Settings", value: "i-lucide-settings" },
  { label: "Check", value: "i-lucide-circle-check" },
  { label: "Star", value: "i-lucide-star" },
  { label: "Briefcase", value: "i-lucide-briefcase" },
])

const title = ref("")
const description = ref("")
const icon = ref(ICON_NONE)

watch(
  () => [open.value, props.step] as const,
  ([isOpen, step]) => {
    if (!isOpen || !step) return
    title.value = step.title?.trim() || step.label
    description.value = step.description ?? ""
    icon.value = step.icon?.trim() || ICON_NONE
  },
)

const canSave = computed(() => title.value.trim().length > 0)

function onSave() {
  if (!canSave.value) return
  const iconValue = icon.value === ICON_NONE ? null : icon.value.trim() || null
  emit("save", {
    title: title.value.trim(),
    description: description.value.trim() || null,
    icon: iconValue,
  })
  open.value = false
}
</script>

<template>
  <UModal v-model:open="open">
    <template #content>
      <div class="p-4 space-y-4 w-[min(28rem,90vw)]" data-testid="step-edit-modal">
        <div>
          <h3 class="text-base font-semibold">{{ t.stepEditTitle }}</h3>
          <p class="text-sm text-muted mt-0.5">
            {{ t.stepEditHint }}
          </p>
        </div>

        <UFormField :label="t.stepEditIcon">
          <USelect
            v-model="icon"
            :items="STEP_ICONS"
            value-key="value"
            class="w-full"
            data-testid="step-edit-icon"
          />
        </UFormField>

        <UFormField :label="t.stepEditTitleLabel" required>
          <UInput
            v-model="title"
            :placeholder="t.stepEditTitlePlaceholder"
            data-testid="step-edit-title"
            @keydown.enter.prevent="onSave"
          />
        </UFormField>

        <UFormField :label="t.stepEditDescriptionLabel">
          <UTextarea
            v-model="description"
            :rows="3"
            autoresize
            :placeholder="t.stepEditDescriptionPlaceholder"
            data-testid="step-edit-description"
          />
        </UFormField>

        <div class="flex justify-end gap-2">
          <UButton color="neutral" variant="ghost" @click="open = false">
            {{ t.cancel }}
          </UButton>
          <UButton
            color="primary"
            :disabled="!canSave"
            data-testid="step-edit-save"
            @click="onSave"
          >
            {{ t.stepEditSave }}
          </UButton>
        </div>
      </div>
    </template>
  </UModal>
</template>
