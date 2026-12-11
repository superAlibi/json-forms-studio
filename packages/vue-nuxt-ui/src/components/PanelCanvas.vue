<script setup lang="ts">
import { computed, ref } from "vue"
import {
  canDrop,
  controlHasDetail,
  controlIsHidden,
  getControlDetail,
  isContainerNode,
  isControlNode,
  type ControlNode,
  type DragPayload,
  type DropTarget,
  type PanelNode,
} from "@jfs/core"
import {
  getCurrentDragPayload,
  isJfsDrag,
  readDragPayload,
  setDragPayload,
} from "@jfs/vue"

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

function targetKey(target: DropTarget): string {
  if (target.location === "root") {
    return `root:${target.index ?? "end"}`
  }
  if (target.location === "detail") {
    return `detail:${target.controlPath}:${target.index ?? "end"}`
  }
  return `container:${target.containerIndex}:${target.index ?? "end"}`
}

function arrayDetail(el: ControlNode) {
  return getControlDetail(el)
}

function hasArrayDetail(el: ControlNode) {
  return controlHasDetail(el)
}

function resolvePayload(event: DragEvent): DragPayload | null {
  return readDragPayload(event) ?? getCurrentDragPayload()
}

/**
 * Always allow drop for JFS drags at the event level (preventDefault),
 * then refine with canDrop. Without preventDefault on dragover, browsers
 * never fire drop — which looked like "containers won't drag in".
 */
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
  // Keep a generous hit target (hard to aim at 6px gaps) while the
  // visual fill stays subtle until dragover highlights the slot.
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
</script>

<template>
  <div
    class="flex flex-1 flex-col rounded-lg border border-default bg-elevated/30 min-h-64 min-w-0 max-h-full overflow-auto p-3 gap-2"
    data-testid="panel-canvas"
    @dragover="onDragOver($event, { location: 'root' })"
    @dragleave="onDragLeave({ location: 'root' })"
    @drop="onDrop($event, { location: 'root' })"
  >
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
        <!-- Insert before first root sibling -->
        <div
          class="reorder-slot"
          :class="slotClass({ location: 'root', index: 0 }, isHorizontalRoot)"
          data-testid="root-slot-0"
          @dragover.stop="onDragOver($event, { location: 'root', index: 0 })"
          @dragleave.stop="onDragLeave({ location: 'root', index: 0 })"
          @drop.stop="onDrop($event, { location: 'root', index: 0 })"
        />

        <template v-for="(el, index) in panel.elements" :key="index">
          <!-- Leaf Control (no array detail) -->
          <div
            v-if="isControlNode(el) && !hasArrayDetail(el)"
            class="group flex items-center gap-2 rounded-md border bg-default px-3 py-2 text-sm cursor-grab shrink-0 grow-0"
            :class="[
              isSelected(`root/${index}`)
                ? 'border-primary ring-2 ring-primary/30'
                : 'border-default',
              draggingPath === `root/${index}` ? 'opacity-50' : '',
              isHorizontalRoot ? 'w-auto max-w-full' : 'w-full',
            ]"
            draggable="true"
            :data-testid="`root-node-${index}`"
            @click="onSelect($event, `root/${index}`)"
            @dragstart="onNodeDragStart($event, `root/${index}`)"
            @dragend="onNodeDragEnd"
          >
            <UIcon name="i-lucide-grip-vertical" class="size-4 text-muted shrink-0" />
            <div class="min-w-0 flex-1">
              <p class="font-medium truncate flex items-center gap-1.5">
                <span class="truncate">{{ controlCaption(el) }}</span>
                <UBadge
                  v-if="controlIsHidden(el)"
                  color="neutral"
                  variant="subtle"
                  size="sm"
                  class="shrink-0"
                >
                  Hidden
                </UBadge>
              </p>
              <p class="text-[11px] text-muted truncate">{{ el.scope }}</p>
            </div>
            <UButton
              icon="i-lucide-trash-2"
              size="xs"
              color="neutral"
              variant="ghost"
              class="shrink-0"
              :class="
                isSelected(`root/${index}`)
                  ? 'opacity-100'
                  : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
              "
              aria-label="Remove control"
              data-testid="canvas-remove"
              @click.stop="emit('remove', `root/${index}`)"
            />
          </div>

          <!-- Array Control with expandable options.detail children (ADR-0009) -->
          <div
            v-else-if="isControlNode(el) && hasArrayDetail(el)"
            class="rounded-md border bg-default p-2 min-w-48 shrink-0 grow-0"
            :class="[
              isSelected(`root/${index}`)
                ? 'border-primary ring-2 ring-primary/30'
                : 'border-default',
              draggingPath === `root/${index}` ? 'opacity-50' : '',
              isHorizontalRoot ? 'w-auto max-w-full' : 'w-full',
            ]"
            :data-testid="`root-node-${index}`"
            data-array-control="true"
          >
            <div
              class="group mb-2 flex items-center gap-2 rounded-md px-1 py-1 text-sm cursor-grab"
              draggable="true"
              @click="onSelect($event, `root/${index}`)"
              @dragstart="onNodeDragStart($event, `root/${index}`)"
              @dragend="onNodeDragEnd"
            >
              <UIcon name="i-lucide-grip-vertical" class="size-4 text-muted shrink-0" />
              <UIcon name="i-lucide-list" class="size-3.5 text-muted shrink-0" />
              <div class="min-w-0 flex-1">
                <p class="font-medium truncate flex items-center gap-1.5">
                  <span class="truncate">{{ controlCaption(el) }}</span>
                  <UBadge color="neutral" variant="subtle" size="sm" class="shrink-0">
                    Array
                  </UBadge>
                  <UBadge
                    v-if="controlIsHidden(el)"
                    color="neutral"
                    variant="subtle"
                    size="sm"
                    class="shrink-0"
                  >
                    Hidden
                  </UBadge>
                </p>
                <p class="text-[11px] text-muted truncate">{{ el.scope }}</p>
              </div>
              <UButton
                icon="i-lucide-trash-2"
                size="xs"
                color="neutral"
                variant="ghost"
                class="shrink-0"
                :class="
                  isSelected(`root/${index}`)
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                "
                aria-label="Remove array control"
                data-testid="canvas-remove"
                @click.stop="emit('remove', `root/${index}`)"
              />
            </div>

            <p class="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
              Array item fields
            </p>

            <ul
              class="flex flex-col gap-1"
              data-testid="array-detail-children"
              :data-control-path="`root/${index}`"
            >
              <div
                class="reorder-slot"
                :class="
                  slotClass(
                    { location: 'detail', controlPath: `root/${index}`, index: 0 },
                    false,
                  )
                "
                :data-testid="`detail-root-${index}-slot-0`"
                @dragover.stop="
                  onDragOver($event, {
                    location: 'detail',
                    controlPath: `root/${index}`,
                    index: 0,
                  })
                "
                @dragleave.stop="
                  onDragLeave({
                    location: 'detail',
                    controlPath: `root/${index}`,
                    index: 0,
                  })
                "
                @drop.stop="
                  onDrop($event, {
                    location: 'detail',
                    controlPath: `root/${index}`,
                    index: 0,
                  })
                "
              />

              <template
                v-for="(child, childIndex) in arrayDetail(el)?.elements ?? []"
                :key="childIndex"
              >
                <li
                  class="group flex items-center gap-2 rounded-md border bg-elevated/50 px-2 py-1.5 text-sm cursor-grab min-w-0"
                  :class="[
                    isSelected(`root/${index}/detail/${childIndex}`)
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-default',
                    draggingPath === `root/${index}/detail/${childIndex}`
                      ? 'opacity-50'
                      : '',
                  ]"
                  draggable="true"
                  :data-testid="`detail-root-${index}-node-${childIndex}`"
                  @click="
                    onSelect($event, `root/${index}/detail/${childIndex}`)
                  "
                  @dragstart.stop="
                    onNodeDragStart(
                      $event,
                      `root/${index}/detail/${childIndex}`,
                    )
                  "
                  @dragend="onNodeDragEnd"
                >
                  <UIcon
                    name="i-lucide-grip-vertical"
                    class="size-3.5 text-muted shrink-0"
                  />
                  <div class="min-w-0 flex-1">
                    <p class="font-medium truncate flex items-center gap-1.5">
                      <span class="truncate">{{ controlCaption(child) }}</span>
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
                    <p class="text-[11px] text-muted truncate">
                      {{ child.scope }}
                    </p>
                  </div>
                  <UButton
                    icon="i-lucide-trash-2"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    class="shrink-0"
                    :class="
                      isSelected(`root/${index}/detail/${childIndex}`)
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                    "
                    aria-label="Remove array item field"
                    data-testid="canvas-remove"
                    @click.stop="
                      emit('remove', `root/${index}/detail/${childIndex}`)
                    "
                  />
                </li>

                <div
                  class="reorder-slot"
                  :class="
                    slotClass(
                      {
                        location: 'detail',
                        controlPath: `root/${index}`,
                        index: childIndex + 1,
                      },
                      false,
                    )
                  "
                  :data-testid="`detail-root-${index}-slot-${childIndex + 1}`"
                  @dragover.stop="
                    onDragOver($event, {
                      location: 'detail',
                      controlPath: `root/${index}`,
                      index: childIndex + 1,
                    })
                  "
                  @dragleave.stop="
                    onDragLeave({
                      location: 'detail',
                      controlPath: `root/${index}`,
                      index: childIndex + 1,
                    })
                  "
                  @drop.stop="
                    onDrop($event, {
                      location: 'detail',
                      controlPath: `root/${index}`,
                      index: childIndex + 1,
                    })
                  "
                />
              </template>
            </ul>
          </div>

          <div
            v-else-if="isContainerNode(el)"
            class="rounded-md border bg-default/80 p-2 min-w-48 shrink-0 grow-0"
            :class="[
              isActive({ location: 'container', containerIndex: index })
                ? 'ring-2 ring-primary'
                : '',
              isSelected(`root/${index}`)
                ? 'border-primary ring-2 ring-primary/30'
                : 'border-default',
              draggingPath === `root/${index}` ? 'opacity-50' : '',
              isHorizontalRoot ? 'w-auto max-w-full' : 'w-full',
            ]"
            data-testid="panel-container"
            draggable="true"
            @click="onSelect($event, `root/${index}`)"
            @dragstart="onNodeDragStart($event, `root/${index}`)"
            @dragend="onNodeDragEnd"
            @dragover.stop="
              onDragOver($event, {
                location: 'container',
                containerIndex: index,
              })
            "
            @dragleave.stop="
              onDragLeave({ location: 'container', containerIndex: index })
            "
            @drop.stop="
              onDrop($event, {
                location: 'container',
                containerIndex: index,
              })
            "
          >
            <div class="mb-2 flex items-center justify-between gap-2">
              <div
                class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted min-w-0"
              >
                <UIcon name="i-lucide-grip-vertical" class="size-3.5 shrink-0" />
                <UIcon
                  :name="
                    el.type === 'HorizontalLayout'
                      ? 'i-lucide-columns-2'
                      : el.type === 'VerticalLayout'
                        ? 'i-lucide-rows-2'
                        : 'i-lucide-layout-dashboard'
                  "
                  class="size-3.5 shrink-0"
                />
                <span class="truncate" data-testid="container-type-label">
                  {{ el.type
                  }}<template v-if="el.label"> · {{ el.label }}</template>
                </span>
              </div>
              <UButton
                icon="i-lucide-trash-2"
                size="xs"
                color="neutral"
                variant="ghost"
                aria-label="Remove container"
                data-testid="canvas-remove"
                @click.stop="emit('remove', `root/${index}`)"
              />
            </div>

            <div
              v-if="el.elements.length === 0"
              class="rounded border border-dashed border-default px-3 py-4 text-center text-xs text-muted"
              @dragover.stop="
                onDragOver($event, {
                  location: 'container',
                  containerIndex: index,
                  index: 0,
                })
              "
              @drop.stop="
                onDrop($event, {
                  location: 'container',
                  containerIndex: index,
                  index: 0,
                })
              "
            >
              Drop fields here (containers are not allowed inside)
            </div>
            <ul
              v-else
              class="gap-1 justify-start content-start"
              :class="
                el.type === 'HorizontalLayout'
                  ? 'flex flex-row flex-wrap items-start'
                  : 'flex flex-col items-stretch'
              "
              data-testid="container-children"
            >
              <div
                class="reorder-slot"
                :class="
                  slotClass(
                    {
                      location: 'container',
                      containerIndex: index,
                      index: 0,
                    },
                    el.type === 'HorizontalLayout',
                  )
                "
                :data-testid="`container-${index}-slot-0`"
                @dragover.stop="
                  onDragOver($event, {
                    location: 'container',
                    containerIndex: index,
                    index: 0,
                  })
                "
                @dragleave.stop="
                  onDragLeave({
                    location: 'container',
                    containerIndex: index,
                    index: 0,
                  })
                "
                @drop.stop="
                  onDrop($event, {
                    location: 'container',
                    containerIndex: index,
                    index: 0,
                  })
                "
              />

              <template
                v-for="(child, childIndex) in el.elements"
                :key="childIndex"
              >
                <!-- Array Control inside container: expand options.detail -->
                <li
                  v-if="hasArrayDetail(child)"
                  class="rounded-md border bg-elevated/30 p-2 min-w-0 list-none shrink-0 grow-0"
                  :class="[
                    isSelected(`root/${index}/elements/${childIndex}`)
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-default',
                    el.type === 'HorizontalLayout'
                      ? 'basis-40 w-auto max-w-full'
                      : 'w-full',
                    draggingPath === `root/${index}/elements/${childIndex}`
                      ? 'opacity-50'
                      : '',
                  ]"
                  :data-testid="`container-${index}-node-${childIndex}`"
                  data-array-control="true"
                >
                  <div
                    class="group mb-2 flex items-center gap-2 text-sm cursor-grab"
                    draggable="true"
                    @click="
                      onSelect($event, `root/${index}/elements/${childIndex}`)
                    "
                    @dragstart.stop="
                      onNodeDragStart(
                        $event,
                        `root/${index}/elements/${childIndex}`,
                      )
                    "
                    @dragend="onNodeDragEnd"
                  >
                    <UIcon
                      name="i-lucide-grip-vertical"
                      class="size-3.5 text-muted shrink-0"
                    />
                    <UIcon name="i-lucide-list" class="size-3.5 text-muted shrink-0" />
                    <div class="min-w-0 flex-1">
                      <p class="font-medium truncate flex items-center gap-1.5">
                        <span class="truncate">{{ controlCaption(child) }}</span>
                        <UBadge color="neutral" variant="subtle" size="sm">
                          Array
                        </UBadge>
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
                      class="shrink-0"
                      aria-label="Remove array control"
                      data-testid="canvas-remove"
                      @click.stop="
                        emit(
                          'remove',
                          `root/${index}/elements/${childIndex}`,
                        )
                      "
                    />
                  </div>
                  <p class="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                    Array item fields
                  </p>
                  <ul
                    class="flex flex-col gap-1"
                    data-testid="array-detail-children"
                    :data-control-path="`root/${index}/elements/${childIndex}`"
                  >
                    <div
                      class="reorder-slot"
                      :class="
                        slotClass(
                          {
                            location: 'detail',
                            controlPath: `root/${index}/elements/${childIndex}`,
                            index: 0,
                          },
                          false,
                        )
                      "
                      :data-testid="`detail-c${index}-${childIndex}-slot-0`"
                      @dragover.stop="
                        onDragOver($event, {
                          location: 'detail',
                          controlPath: `root/${index}/elements/${childIndex}`,
                          index: 0,
                        })
                      "
                      @dragleave.stop="
                        onDragLeave({
                          location: 'detail',
                          controlPath: `root/${index}/elements/${childIndex}`,
                          index: 0,
                        })
                      "
                      @drop.stop="
                        onDrop($event, {
                          location: 'detail',
                          controlPath: `root/${index}/elements/${childIndex}`,
                          index: 0,
                        })
                      "
                    />
                    <template
                      v-for="(detailChild, detailIndex) in arrayDetail(child)
                        ?.elements ?? []"
                      :key="detailIndex"
                    >
                      <li
                        class="group flex items-center gap-2 rounded-md border bg-default px-2 py-1.5 text-sm cursor-grab min-w-0"
                        :class="[
                          isSelected(
                            `root/${index}/elements/${childIndex}/detail/${detailIndex}`,
                          )
                            ? 'border-primary ring-2 ring-primary/30'
                            : 'border-default',
                          draggingPath ===
                          `root/${index}/elements/${childIndex}/detail/${detailIndex}`
                            ? 'opacity-50'
                            : '',
                        ]"
                        draggable="true"
                        :data-testid="`detail-c${index}-${childIndex}-node-${detailIndex}`"
                        @click="
                          onSelect(
                            $event,
                            `root/${index}/elements/${childIndex}/detail/${detailIndex}`,
                          )
                        "
                        @dragstart.stop="
                          onNodeDragStart(
                            $event,
                            `root/${index}/elements/${childIndex}/detail/${detailIndex}`,
                          )
                        "
                        @dragend="onNodeDragEnd"
                      >
                        <UIcon
                          name="i-lucide-grip-vertical"
                          class="size-3.5 text-muted shrink-0"
                        />
                        <div class="min-w-0 flex-1">
                          <p class="font-medium truncate">
                            {{ controlCaption(detailChild) }}
                          </p>
                          <p class="text-[11px] text-muted truncate">
                            {{ detailChild.scope }}
                          </p>
                        </div>
                        <UButton
                          icon="i-lucide-trash-2"
                          size="xs"
                          color="neutral"
                          variant="ghost"
                          class="shrink-0"
                          aria-label="Remove array item field"
                          data-testid="canvas-remove"
                          @click.stop="
                            emit(
                              'remove',
                              `root/${index}/elements/${childIndex}/detail/${detailIndex}`,
                            )
                          "
                        />
                      </li>
                      <div
                        class="reorder-slot"
                        :class="
                          slotClass(
                            {
                              location: 'detail',
                              controlPath: `root/${index}/elements/${childIndex}`,
                              index: detailIndex + 1,
                            },
                            false,
                          )
                        "
                        :data-testid="`detail-c${index}-${childIndex}-slot-${detailIndex + 1}`"
                        @dragover.stop="
                          onDragOver($event, {
                            location: 'detail',
                            controlPath: `root/${index}/elements/${childIndex}`,
                            index: detailIndex + 1,
                          })
                        "
                        @dragleave.stop="
                          onDragLeave({
                            location: 'detail',
                            controlPath: `root/${index}/elements/${childIndex}`,
                            index: detailIndex + 1,
                          })
                        "
                        @drop.stop="
                          onDrop($event, {
                            location: 'detail',
                            controlPath: `root/${index}/elements/${childIndex}`,
                            index: detailIndex + 1,
                          })
                        "
                      />
                    </template>
                  </ul>
                </li>

                <li
                  v-else
                  class="group flex items-center gap-2 rounded-md border bg-elevated/50 px-2 py-1.5 text-sm cursor-grab min-w-0 shrink-0 grow-0"
                  :class="[
                    isSelected(`root/${index}/elements/${childIndex}`)
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-default',
                    el.type === 'HorizontalLayout'
                      ? 'basis-40 w-auto max-w-full'
                      : 'w-full',
                    draggingPath === `root/${index}/elements/${childIndex}`
                      ? 'opacity-50'
                      : '',
                  ]"
                  draggable="true"
                  :data-testid="`container-${index}-node-${childIndex}`"
                  @click="
                    onSelect($event, `root/${index}/elements/${childIndex}`)
                  "
                  @dragstart.stop="
                    onNodeDragStart(
                      $event,
                      `root/${index}/elements/${childIndex}`,
                    )
                  "
                  @dragend="onNodeDragEnd"
                >
                  <UIcon
                    name="i-lucide-grip-vertical"
                    class="size-3.5 text-muted shrink-0"
                  />
                  <div class="min-w-0 flex-1">
                    <p class="font-medium truncate flex items-center gap-1.5">
                      <span class="truncate">{{ controlCaption(child) }}</span>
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
                    <p class="text-[11px] text-muted truncate">
                      {{ child.scope }}
                    </p>
                  </div>
                  <UButton
                    icon="i-lucide-trash-2"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    class="shrink-0"
                    :class="
                      isSelected(`root/${index}/elements/${childIndex}`)
                        ? 'opacity-100'
                        : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                    "
                    aria-label="Remove control"
                    data-testid="canvas-remove"
                    @click.stop="
                      emit('remove', `root/${index}/elements/${childIndex}`)
                    "
                  />
                </li>

                <div
                  class="reorder-slot"
                  :class="
                    slotClass(
                      {
                        location: 'container',
                        containerIndex: index,
                        index: childIndex + 1,
                      },
                      el.type === 'HorizontalLayout',
                    )
                  "
                  :data-testid="`container-${index}-slot-${childIndex + 1}`"
                  @dragover.stop="
                    onDragOver($event, {
                      location: 'container',
                      containerIndex: index,
                      index: childIndex + 1,
                    })
                  "
                  @dragleave.stop="
                    onDragLeave({
                      location: 'container',
                      containerIndex: index,
                      index: childIndex + 1,
                    })
                  "
                  @drop.stop="
                    onDrop($event, {
                      location: 'container',
                      containerIndex: index,
                      index: childIndex + 1,
                    })
                  "
                />
              </template>
            </ul>
          </div>

          <!-- Insert after this root sibling -->
          <div
            class="reorder-slot"
            :class="
              slotClass(
                { location: 'root', index: index + 1 },
                isHorizontalRoot,
              )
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
