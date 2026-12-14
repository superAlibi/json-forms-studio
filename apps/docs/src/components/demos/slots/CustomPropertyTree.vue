<script setup lang="ts">
import type { PropertySlotProps } from "@jsonforms-studio/core"

defineProps<PropertySlotProps>()
</script>

<template>
  <div class="jfs-custom-slot" data-testid="custom-property-slot">
    <h2>自定义 <code>property</code> 子槽</h2>
    <p class="jfs-muted">
      默认 palette 父面板保留；只替换属性树。整栏覆盖
      <code>palette</code> 会停用本子槽。
    </p>
    <p v-if="!hasSchema" class="jfs-muted">加载 schema 后才会填充 scope。</p>
    <ul v-else>
      <li v-for="node in propertyTree" :key="node.scope ?? node.key">
        {{ node.title ?? node.key }}
        <code v-if="node.scope">{{ node.scope }}</code>
      </li>
    </ul>
  </div>
</template>
