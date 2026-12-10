<script setup lang="ts">
import { ref } from "vue"
import {
  canDrop,
  isContainerNode,
  isControlNode,
  type DragPayload,
  type DropTarget,
  type PanelNode,
} from "@jfs/core"
import { getCurrentDragPayload, readDragPayload, setDragPayload } from "../dnd"

defineProps<{
  panel: PanelNode
}>()

const emit = defineEmits<{
  drop: [payload: DragPayload, target: DropTarget]
  remove: [path: string]
  reject: [message: string]
}>()

const activeTarget = ref<string | null>(null)

function targetKey(target: DropTarget): string {
  if (target.location === "root") {
    return `root:${target.index ?? "end"}`
  }
  return `container:${target.containerIndex}:${target.index ?? "end"}`
}

function resolvePayload(event: DragEvent): DragPayload | null {
  return getCurrentDragPayload() ?? readDragPayload(event)
}

function onDragOver(event: DragEvent, panel: PanelNode, target: DropTarget) {
  const payload = resolvePayload(event)
  if (!payload) return
  const allowed = canDrop(panel, payload, target)
  if (!allowed.ok) {
    if (event.dataTransfer) event.dataTransfer.dropEffect = "none"
    return
  }
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect =
      payload.kind === "panel-node" ? "move" : "copy"
  }
  activeTarget.value = targetKey(target)
}

function onDragLeave(target: DropTarget) {
  if (activeTarget.value === targetKey(target)) {
    activeTarget.value = null
  }
}

function onDrop(event: DragEvent, panel: PanelNode, target: DropTarget) {
  event.preventDefault()
  activeTarget.value = null
  const payload = resolvePayload(event)
  if (!payload) return
  const allowed = canDrop(panel, payload, target)
  if (!allowed.ok) {
    emit("reject", allowed.issue?.message ?? "Drop rejected.")
    return
  }
  emit("drop", payload, target)
}

function isActive(target: DropTarget) {
  return activeTarget.value === targetKey(target)
}

function onNodeDragStart(event: DragEvent, path: string) {
  setDragPayload(event, { kind: "panel-node", path })
}

function scopeLabel(scope: string) {
  const parts = scope.split("/")
  return parts[parts.length - 1] || scope
}
</script>

<template>
  <div
    class="flex flex-1 flex-col rounded-lg border border-default bg-elevated/30 min-h-64 p-3 gap-2"
    @dragover="onDragOver($event, panel, { location: 'root' })"
    @dragleave="onDragLeave({ location: 'root' })"
    @drop="onDrop($event, panel, { location: 'root' })"
  >
    <div
      v-if="panel.elements.length === 0"
      class="flex flex-1 items-center justify-center rounded-md border border-dashed border-default p-8 text-center"
      :class="
        isActive({ location: 'root' }) ? 'border-primary bg-primary/5' : ''
      "
    >
      <div class="max-w-sm space-y-2">
        <p class="text-sm font-medium">Empty panel</p>
        <p class="text-sm text-muted">
          Drag containers or schema fields from the right palette into this step.
        </p>
      </div>
    </div>

    <template v-else>
      <div
        class="flex flex-1 gap-2"
        :class="
          panel.type === 'HorizontalLayout'
            ? 'flex-row flex-wrap items-start'
            : 'flex-col'
        "
      >
        <template v-for="(el, index) in panel.elements" :key="index">
          <div
            v-if="isControlNode(el)"
            class="group flex items-center gap-2 rounded-md border border-default bg-default px-3 py-2 text-sm cursor-grab"
            draggable="true"
            @dragstart="onNodeDragStart($event, `root/${index}`)"
          >
            <UIcon name="i-lucide-component" class="size-4 text-muted" />
            <div class="min-w-0 flex-1">
              <p class="font-medium truncate">
                {{
                  typeof el.label === "string" ? el.label : scopeLabel(el.scope)
                }}
              </p>
              <p class="text-[11px] text-muted truncate">{{ el.scope }}</p>
            </div>
            <UButton
              icon="i-lucide-trash-2"
              size="xs"
              color="neutral"
              variant="ghost"
              class="opacity-0 group-hover:opacity-100"
              aria-label="Remove control"
              @click="emit('remove', `root/${index}`)"
            />
          </div>

          <div
            v-else-if="isContainerNode(el)"
            class="rounded-md border border-default bg-default/80 p-2 min-w-48 flex-1"
            :class="
              isActive({ location: 'container', containerIndex: index })
                ? 'ring-2 ring-primary'
                : ''
            "
            draggable="true"
            @dragstart="onNodeDragStart($event, `root/${index}`)"
            @dragover.stop="
              onDragOver($event, panel, {
                location: 'container',
                containerIndex: index,
              })
            "
            @dragleave.stop="
              onDragLeave({ location: 'container', containerIndex: index })
            "
            @drop.stop="
              onDrop($event, panel, {
                location: 'container',
                containerIndex: index,
              })
            "
          >
            <div class="mb-2 flex items-center justify-between gap-2">
              <div
                class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted"
              >
                <UIcon name="i-lucide-layout-dashboard" class="size-3.5" />
                {{ el.label || el.type }}
              </div>
              <UButton
                icon="i-lucide-trash-2"
                size="xs"
                color="neutral"
                variant="ghost"
                aria-label="Remove container"
                @click="emit('remove', `root/${index}`)"
              />
            </div>

            <div
              v-if="el.elements.length === 0"
              class="rounded border border-dashed border-default px-3 py-4 text-center text-xs text-muted"
            >
              Drop fields here (containers are not allowed inside)
            </div>
            <ul v-else class="space-y-1.5">
              <li
                v-for="(child, childIndex) in el.elements"
                :key="childIndex"
                class="group flex items-center gap-2 rounded-md border border-default bg-elevated/50 px-2 py-1.5 text-sm cursor-grab"
                draggable="true"
                @dragstart.stop="
                  onNodeDragStart(
                    $event,
                    `root/${index}/elements/${childIndex}`,
                  )
                "
              >
                <div class="min-w-0 flex-1">
                  <p class="font-medium truncate">
                    {{
                      typeof child.label === "string"
                        ? child.label
                        : scopeLabel(child.scope)
                    }}
                  </p>
                  <p class="text-[11px] text-muted truncate">
                    {{ child.scope }}
                  </p>
                </div>
                <UButton
                  icon="i-lucide-trash-2"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  class="opacity-0 group-hover:opacity-100"
                  aria-label="Remove control"
                  @click="
                    emit('remove', `root/${index}/elements/${childIndex}`)
                  "
                />
              </li>
            </ul>
          </div>
        </template>
      </div>

      <div
        class="mt-2 h-8 rounded border border-dashed border-transparent text-center text-[11px] text-muted leading-8"
        :class="
          isActive({ location: 'root' })
            ? 'border-primary bg-primary/5 text-primary'
            : ''
        "
      >
        Drop on panel root
      </div>
    </template>
  </div>
</template>
