<script setup lang="ts">
import { computed, inject } from "vue"
import {
  controlHasDetail,
  controlIsHidden,
  getControlDetail,
  isContainerNode,
  isControlNode,
  type ControlNode,
  type DropTarget,
  type LayoutElement,
} from "@jsonforms-studio/core"
import { panelCanvasKey, type PanelCanvasApi } from "./panel-canvas-context"

defineOptions({ name: "PanelCanvasNode" })

const props = defineProps<{
  node: LayoutElement
  path: string
  horizontal: boolean
}>()

const canvas = inject(panelCanvasKey) as PanelCanvasApi

const selected = computed(() => canvas.isSelected(props.path))

function caption(el: ControlNode) {
  return canvas.controlCaption(el)
}

const detail = computed(() =>
  isControlNode(props.node) ? getControlDetail(props.node) : undefined,
)

const hasDetail = computed(
  () => isControlNode(props.node) && controlHasDetail(props.node),
)

const container = computed(() =>
  isContainerNode(props.node) ? props.node : null,
)

const horizontalChildren = computed(
  () => container.value?.type === "HorizontalLayout",
)

function containerTarget(index?: number): DropTarget {
  return {
    location: "container",
    containerPath: props.path,
    ...(index !== undefined ? { index } : {}),
  }
}

function detailTarget(index: number): DropTarget {
  return { location: "detail", controlPath: props.path, index }
}
</script>

<template>
  <!-- Leaf Control -->
  <div
    v-if="isControlNode(node) && !hasDetail"
    class="group flex items-center gap-2 rounded-md border bg-default px-3 py-2 text-sm cursor-grab shrink-0 grow-0"
    :class="[
      selected ? 'border-primary ring-2 ring-primary/30' : 'border-default',
      canvas.draggingPath === path ? 'opacity-50' : '',
      horizontal ? 'w-auto max-w-full' : 'w-full',
    ]"
    draggable="true"
    :data-testid="`canvas-node`"
    :data-path="path"
    @click="canvas.onSelect($event, path)"
    @dragstart="canvas.onNodeDragStart($event, path)"
    @dragend="canvas.onNodeDragEnd"
  >
    <UIcon name="i-lucide-grip-vertical" class="size-4 text-muted shrink-0" />
    <div class="min-w-0 flex-1">
      <p class="font-medium truncate flex items-center gap-1.5">
        <span class="truncate">{{ caption(node) }}</span>
        <UBadge
          v-if="controlIsHidden(node)"
          color="neutral"
          variant="subtle"
          size="sm"
          class="shrink-0"
        >
          Hidden
        </UBadge>
      </p>
      <p class="text-[11px] text-muted truncate">{{ node.scope }}</p>
    </div>
    <UButton
      icon="i-lucide-trash-2"
      size="xs"
      color="neutral"
      variant="ghost"
      class="shrink-0"
      :class="
        selected
          ? 'opacity-100'
          : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
      "
      aria-label="Remove control"
      data-testid="canvas-remove"
      @click.stop="canvas.remove(path)"
    />
  </div>

  <!-- Array Control with options.detail -->
  <div
    v-else-if="isControlNode(node) && hasDetail"
    class="rounded-md border bg-default p-2 min-w-48 shrink-0 grow-0"
    :class="[
      selected ? 'border-primary ring-2 ring-primary/30' : 'border-default',
      canvas.draggingPath === path ? 'opacity-50' : '',
      horizontal ? 'w-auto max-w-full' : 'w-full',
    ]"
    data-array-control="true"
    :data-path="path"
  >
    <div
      class="group mb-2 flex items-center gap-2 rounded-md px-1 py-1 text-sm cursor-grab"
      draggable="true"
      @click="canvas.onSelect($event, path)"
      @dragstart="canvas.onNodeDragStart($event, path)"
      @dragend="canvas.onNodeDragEnd"
    >
      <UIcon name="i-lucide-grip-vertical" class="size-4 text-muted shrink-0" />
      <UIcon name="i-lucide-list" class="size-3.5 text-muted shrink-0" />
      <div class="min-w-0 flex-1">
        <p class="font-medium truncate flex items-center gap-1.5">
          <span class="truncate">{{ caption(node) }}</span>
          <UBadge color="neutral" variant="subtle" size="sm" class="shrink-0">
            Array
          </UBadge>
          <UBadge
            v-if="controlIsHidden(node)"
            color="neutral"
            variant="subtle"
            size="sm"
            class="shrink-0"
          >
            Hidden
          </UBadge>
        </p>
        <p class="text-[11px] text-muted truncate">{{ node.scope }}</p>
      </div>
      <UButton
        icon="i-lucide-trash-2"
        size="xs"
        color="neutral"
        variant="ghost"
        class="shrink-0"
        aria-label="Remove array control"
        data-testid="canvas-remove"
        @click.stop="canvas.remove(path)"
      />
    </div>

    <p class="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
      Array item fields
    </p>

    <ul class="flex flex-col gap-1" data-testid="array-detail-children" :data-control-path="path">
      <div
        class="reorder-slot"
        :class="canvas.slotClass(detailTarget(0), false)"
        :data-testid="`detail-slot-${path}-0`"
        @dragover.stop="canvas.onDragOver($event, detailTarget(0))"
        @dragleave.stop="canvas.onDragLeave(detailTarget(0))"
        @drop.stop="canvas.onDrop($event, detailTarget(0))"
      />
      <template v-for="(child, childIndex) in detail?.elements ?? []" :key="childIndex">
        <li
          class="group flex items-center gap-2 rounded-md border bg-elevated/50 px-2 py-1.5 text-sm cursor-grab min-w-0"
          :class="[
            canvas.isSelected(`${path}/detail/${childIndex}`)
              ? 'border-primary ring-2 ring-primary/30'
              : 'border-default',
            canvas.draggingPath === `${path}/detail/${childIndex}` ? 'opacity-50' : '',
          ]"
          draggable="true"
          :data-path="`${path}/detail/${childIndex}`"
          @click="canvas.onSelect($event, `${path}/detail/${childIndex}`)"
          @dragstart.stop="canvas.onNodeDragStart($event, `${path}/detail/${childIndex}`)"
          @dragend="canvas.onNodeDragEnd"
        >
          <UIcon name="i-lucide-grip-vertical" class="size-3.5 text-muted shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="font-medium truncate flex items-center gap-1.5">
              <span class="truncate">{{ caption(child) }}</span>
              <UBadge
                v-if="controlIsHidden(child)"
                color="neutral"
                variant="subtle"
                size="sm"
                class="shrink-0"
              >
                Hidden
              </UBadge>
            </p>
            <p class="text-[11px] text-muted truncate">{{ child.scope }}</p>
          </div>
          <UButton
            icon="i-lucide-trash-2"
            size="xs"
            color="neutral"
            variant="ghost"
            class="shrink-0"
            aria-label="Remove array item field"
            data-testid="canvas-remove"
            @click.stop="canvas.remove(`${path}/detail/${childIndex}`)"
          />
        </li>
        <div
          class="reorder-slot"
          :class="canvas.slotClass(detailTarget(childIndex + 1), false)"
          @dragover.stop="canvas.onDragOver($event, detailTarget(childIndex + 1))"
          @dragleave.stop="canvas.onDragLeave(detailTarget(childIndex + 1))"
          @drop.stop="canvas.onDrop($event, detailTarget(childIndex + 1))"
        />
      </template>
    </ul>
  </div>

  <!-- Nested layout / Group -->
  <div
    v-else-if="container"
    class="rounded-md border bg-default/80 p-2 min-w-48 shrink-0 grow-0"
    :class="[
      canvas.isActive(containerTarget()) ? 'ring-2 ring-primary' : '',
      selected ? 'border-primary ring-2 ring-primary/30' : 'border-default',
      canvas.draggingPath === path ? 'opacity-50' : '',
      horizontal ? 'w-auto max-w-full' : 'w-full',
    ]"
    data-testid="panel-container"
    :data-path="path"
    :data-container-type="container.type"
    draggable="true"
    @click="canvas.onSelect($event, path)"
    @dragstart="canvas.onNodeDragStart($event, path)"
    @dragend="canvas.onNodeDragEnd"
    @dragover.stop="canvas.onDragOver($event, containerTarget())"
    @dragleave.stop="canvas.onDragLeave(containerTarget())"
    @drop.stop="canvas.onDrop($event, containerTarget())"
  >
    <div class="mb-2 flex items-center justify-between gap-2">
      <div
        class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted min-w-0"
      >
        <UIcon name="i-lucide-grip-vertical" class="size-3.5 shrink-0" />
        <UIcon
          :name="
            container.type === 'HorizontalLayout'
              ? 'i-lucide-columns-2'
              : container.type === 'VerticalLayout'
                ? 'i-lucide-rows-2'
                : 'i-lucide-layout-dashboard'
          "
          class="size-3.5 shrink-0"
        />
        <span class="truncate" data-testid="container-type-label">
          {{ container.type
          }}<template v-if="container.label"> · {{ container.label }}</template>
        </span>
      </div>
      <UButton
        icon="i-lucide-trash-2"
        size="xs"
        color="neutral"
        variant="ghost"
        aria-label="Remove container"
        data-testid="canvas-remove"
        @click.stop="canvas.remove(path)"
      />
    </div>

    <div
      v-if="container.elements.length === 0"
      class="rounded border border-dashed border-default px-3 py-4 text-center text-xs text-muted"
      data-testid="container-empty"
      @dragover.stop="canvas.onDragOver($event, containerTarget(0))"
      @drop.stop="canvas.onDrop($event, containerTarget(0))"
    >
      Drop fields or layouts here
    </div>
    <div
      v-else
      class="gap-1 justify-start content-start"
      :class="
        horizontalChildren
          ? 'flex flex-row flex-wrap items-start'
          : 'flex flex-col items-stretch'
      "
      data-testid="container-children"
    >
      <div
        class="reorder-slot"
        :class="canvas.slotClass(containerTarget(0), horizontalChildren)"
        :data-testid="`container-slot-${path}-0`"
        @dragover.stop="canvas.onDragOver($event, containerTarget(0))"
        @dragleave.stop="canvas.onDragLeave(containerTarget(0))"
        @drop.stop="canvas.onDrop($event, containerTarget(0))"
      />
      <template v-for="(child, childIndex) in container.elements" :key="childIndex">
        <PanelCanvasNode
          :node="child"
          :path="`${path}/elements/${childIndex}`"
          :horizontal="horizontalChildren"
        />
        <div
          class="reorder-slot"
          :class="
            canvas.slotClass(containerTarget(childIndex + 1), horizontalChildren)
          "
          :data-testid="`container-slot-${path}-${childIndex + 1}`"
          @dragover.stop="canvas.onDragOver($event, containerTarget(childIndex + 1))"
          @dragleave.stop="canvas.onDragLeave(containerTarget(childIndex + 1))"
          @drop.stop="canvas.onDrop($event, containerTarget(childIndex + 1))"
        />
      </template>
    </div>
  </div>
</template>
