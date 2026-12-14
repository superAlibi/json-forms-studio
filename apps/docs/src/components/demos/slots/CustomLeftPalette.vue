<script setup lang="ts">
import type { PaletteSlotProps } from "@jsonforms-studio/core"

defineProps<PaletteSlotProps>()
</script>

<template>
  <aside class="jfs-custom-slot" data-testid="custom-left-palette">
    <div>
      <h2>自定义左栏 palette</h2>
      <p class="jfs-muted">
        <code>defineRender</code> · <code>isSlot("palette")</code> —
        接收原始 json-schema、containers 与 DnD 规则。设计器包只编辑
        ui-schema。
      </p>
    </div>

    <div>
      <h3>容器</h3>
      <ul>
        <li v-for="c in containers" :key="c.type">
          <strong>{{ c.label }}</strong>
          (<code>{{ c.type }}</code>) · 可投放：
          {{ c.dropTargets.join(", ") }}
        </li>
      </ul>
    </div>

    <div>
      <h3>DnD 指南</h3>
      <p>{{ dnd.summary }}</p>
      <ul>
        <li v-for="(rule, i) in dnd.rules" :key="i">{{ rule }}</li>
      </ul>
      <p class="jfs-muted">
        MIME <code>{{ dnd.mimeType }}</code> · kinds
        <code>{{ dnd.dragPayloadKinds.join(" | ") }}</code>
      </p>
    </div>

    <div>
      <h3>原始 json-schema</h3>
      <pre>{{ JSON.stringify(jsonSchema, null, 2) }}</pre>
    </div>

    <div>
      <h3>属性树</h3>
      <p v-if="!hasSchema" class="jfs-muted">加载 schema 后才会填充 scope。</p>
      <ul v-else>
        <li v-for="node in propertyTree" :key="node.scope ?? node.key">
          {{ node.title ?? node.key }}
          <code v-if="node.scope">{{ node.scope }}</code>
          <span
            v-if="node.scope && usedScopeCounts.get(node.scope)"
            class="jfs-muted"
          >
            · 已用 ×{{ usedScopeCounts.get(node.scope) }}
          </span>
        </li>
      </ul>
    </div>
  </aside>
</template>
