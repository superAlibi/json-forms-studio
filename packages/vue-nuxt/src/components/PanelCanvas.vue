<script setup lang="ts">
import { computed, provide, reactive, ref } from "vue"
import {
  canDrop,
  NESTING_WARN_DEPTH,
  panelHasDeepNesting,
  type ControlNode,
  type DragPayload,
  type DropTarget,
  type PanelNode,
} from "@jsonforms-studio/core"
import {
  getCurrentDragPayload,
  isJfsDrag,
  readDragPayload,
  setDragPayload,
  useTranslation,
} from "@jsonforms-studio/vue"
import PanelCanvasNode from "./PanelCanvasNode.vue"
import { panelCanvasKey, type PanelCanvasApi } from "./panel-canvas-context"

const props = defineProps<{
  panel: PanelNode
  selection?: string | null
}>()

const emit = defineEmits<{
  drop: [payload: DragPayload, target: DropTarget]
  remove: [path: string]
  reject: [message: string]
  select: [path: string]
}>()

const t = useTranslation()

function isSelected(path: string) {
  return props.selection === path
}

function onSelect(event: MouseEvent, path: string) {
  event.stopPropagation()
  emit("select", path)
}

const activeTarget = ref<string | null>(null)
const draggingPath = ref<string | null>(null)

const isHorizontalRoot = computed(() => props.panel.type === "HorizontalLayout")
const deepNesting = computed(() => panelHasDeepNesting(props.panel))
const warningText = computed(() =>
  t.value.nestingDepthWarning.replace("{depth}", String(NESTING_WARN_DEPTH)),
)

function targetKey(target: DropTarget): string {
  if (target.location === "root") {
    return `root:${target.index ?? "end"}`
  }
  if (target.location === "detail") {
    return `detail:${target.controlPath}:${target.index ?? "end"}`
  }
  const path =
    target.containerPath ??
    (target.containerIndex !== undefined ? `root/${target.containerIndex}` : "")
  return `container:${path}:${target.index ?? "end"}`
}

function resolvePayload(event: DragEvent): DragPayload | null {
  return readDragPayload(event) ?? getCurrentDragPayload()
}

function onDragOver(event: DragEvent, target: DropTarget) {
  if (!isJfsDrag(event)) return

  const payload = resolvePayload(event)
  if (payload) {
    const allowed = canDrop(props.panel, payload, target)
    if (!allowed.ok) {
      if (event.dataTransfer) event.dataTransfer.dropEffect = "none"
      event.preventDefault()
      activeTarget.value = null
      return
    }
    event.preventDefault()
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect =
        payload.kind === "panel-node" ? "move" : "copy"
    }
    activeTarget.value = targetKey(target)
    return
  }

  event.preventDefault()
  if (event.dataTransfer) event.dataTransfer.dropEffect = "copy"
  activeTarget.value = targetKey(target)
}

function onDragLeave(target: DropTarget) {
  if (activeTarget.value === targetKey(target)) {
    activeTarget.value = null
  }
}

function onDrop(event: DragEvent, target: DropTarget) {
  event.preventDefault()
  event.stopPropagation()
  activeTarget.value = null
  draggingPath.value = null
  const payload = resolvePayload(event)
  if (!payload) {
    emit("reject", "Could not read drag payload. Try again.")
    return
  }
  const allowed = canDrop(props.panel, payload, target)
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
  draggingPath.value = path
  setDragPayload(event, { kind: "panel-node", path })
}

function onNodeDragEnd() {
  draggingPath.value = null
  activeTarget.value = null
}

function scopeLabel(scope: string) {
  const parts = scope.split("/")
  return parts[parts.length - 1] || scope
}

function controlCaption(el: ControlNode) {
  return typeof el.label === "string" ? el.label : scopeLabel(el.scope)
}

function slotClass(target: DropTarget, horizontal: boolean) {
  const active = isActive(target)
  if (horizontal) {
    return [
      "shrink-0 self-stretch rounded transition-colors min-w-3",
      active ? "w-3 bg-primary/70" : "w-3 bg-transparent hover:bg-primary/15",
    ]
  }
  return [
    "w-full rounded transition-colors min-h-3",
    active ? "h-3 bg-primary/70" : "h-3 bg-transparent",
  ]
}

const api = reactive({
  get draggingPath() {
    return draggingPath.value
  },
  isSelected,
  isActive,
  slotClass,
  controlCaption,
  onSelect,
  onDragOver,
  onDragLeave,
  onDrop,
  onNodeDragStart,
  onNodeDragEnd,
  remove: (path: string) => emit("remove", path),
}) as PanelCanvasApi

provide(panelCanvasKey, api)
</script>

<template>
  <div
    class="flex flex-1 flex-col rounded-lg border border-default bg-elevated/30 min-h-64 min-w-0 max-h-full overflow-auto p-3 gap-2"
    data-testid="panel-canvas"
    @dragover="onDragOver($event, { location: 'root' })"
    @dragleave="onDragLeave({ location: 'root' })"
    @drop="onDrop($event, { location: 'root' })"
  >
    <p
      v-if="deepNesting"
      class="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning"
      data-testid="nesting-depth-warning"
      role="status"
    >
      {{ warningText }}
    </p>

    <div
      v-if="panel.elements.length === 0"
      class="flex flex-1 items-center justify-center rounded-md border border-dashed border-default p-8 text-center pointer-events-none"
      :class="
        isActive({ location: 'root' }) ? 'border-primary bg-primary/5' : ''
      "
      data-testid="panel-empty"
    >
      <div class="max-w-sm space-y-2">
        <p class="text-sm font-medium">Empty panel</p>
        <p class="text-sm text-muted">
          Drag containers or schema fields from the left palette into this step.
        </p>
      </div>
    </div>

    <template v-else>
      <div
        class="flex w-full shrink-0 gap-1 justify-start content-start"
        :class="
          isHorizontalRoot
            ? 'flex-row flex-wrap items-start'
            : 'flex-col items-stretch'
        "
        data-testid="panel-root-list"
      >
        <div
          class="reorder-slot"
          :class="slotClass({ location: 'root', index: 0 }, isHorizontalRoot)"
          data-testid="root-slot-0"
          @dragover.stop="onDragOver($event, { location: 'root', index: 0 })"
          @dragleave.stop="onDragLeave({ location: 'root', index: 0 })"
          @drop.stop="onDrop($event, { location: 'root', index: 0 })"
        />

        <template v-for="(el, index) in panel.elements" :key="index">
          <PanelCanvasNode
            :node="el"
            :path="`root/${index}`"
            :horizontal="isHorizontalRoot"
          />
          <div
            class="reorder-slot"
            :class="
              slotClass({ location: 'root', index: index + 1 }, isHorizontalRoot)
            "
            :data-testid="`root-slot-${index + 1}`"
            @dragover.stop="
              onDragOver($event, { location: 'root', index: index + 1 })
            "
            @dragleave.stop="
              onDragLeave({ location: 'root', index: index + 1 })
            "
            @drop.stop="onDrop($event, { location: 'root', index: index + 1 })"
          />
        </template>
      </div>

      <div
        class="mt-2 h-8 w-full shrink-0 rounded border border-dashed text-center text-[11px] text-muted leading-8"
        :class="
          isActive({ location: 'root' })
            ? 'border-primary bg-primary/5 text-primary'
            : 'border-default'
        "
        data-testid="panel-root-drop"
        @dragover="onDragOver($event, { location: 'root' })"
        @drop="onDrop($event, { location: 'root' })"
      >
        Drop on panel root (append)
      </div>
    </template>
  </div>
</template>
