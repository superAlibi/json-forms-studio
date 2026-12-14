<script setup lang="ts">
import type { InspectorSlotProps } from "@jsonforms-studio/core"

defineProps<InspectorSlotProps>()
</script>

<template>
  <aside
    class="jfs-custom-slot jfs-custom-slot--right"
    data-testid="custom-right-inspector"
  >
    <div>
      <h2>自定义右栏 inspector</h2>
      <p class="jfs-muted">
        <code>defineRender</code> · <code>isSlot("inspector")</code> —
        接收选中的 <code>uiSchema</code> + 解析后的
        <code>jsonSchema</code>（以及层级 / 可编辑属性 schema）。
      </p>
    </div>

    <div>
      <h3>选中类型</h3>
      <p v-if="selectionType">
        <code>{{ selectionType }}</code>
        <span v-if="selection" class="jfs-muted"> · path {{ selection }}</span>
      </p>
      <p v-else class="jfs-muted">尚未选中 — 在画布点击一个节点。</p>
    </div>

    <div>
      <h3>uiSchema（选中节点）</h3>
      <pre v-if="uiSchema">{{ JSON.stringify(uiSchema, null, 2) }}</pre>
      <p v-else class="jfs-muted">画布有选中前为 null。</p>
    </div>

    <div>
      <h3>jsonSchema（由 scope 解析）</h3>
      <pre v-if="jsonSchema">{{ JSON.stringify(jsonSchema, null, 2) }}</pre>
      <p v-else class="jfs-muted">
        非 Control 或无法解析时显式为 <code>null</code>。
      </p>
    </div>

    <div>
      <h3>层级</h3>
      <ol v-if="selectionHierarchy.length">
        <li v-for="level in selectionHierarchy" :key="level.path">
          <strong>{{ level.kind }}</strong>
          · {{ level.type }}
          <span class="jfs-muted">{{ level.label }}</span>
          <code>{{ level.path }}</code>
        </li>
      </ol>
      <p v-else class="jfs-muted">有画布选中前为空。</p>
    </div>

    <div>
      <h3>可编辑属性 schema</h3>
      <pre v-if="availablePropertiesSchema">{{
        JSON.stringify(availablePropertiesSchema, null, 2)
      }}</pre>
      <p v-else class="jfs-muted">选中节点前无 schema。</p>
    </div>
  </aside>
</template>
