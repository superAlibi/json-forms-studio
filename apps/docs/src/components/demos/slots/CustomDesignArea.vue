<script setup lang="ts">
import type { DesignAreaSlotProps } from "@jsonforms-studio/core"

defineProps<DesignAreaSlotProps>()
</script>

<template>
  <div class="jfs-custom-slot" data-testid="custom-design-area">
    <h2>自定义 <code>designArea</code></h2>
    <p class="jfs-muted">
      整栏覆盖中间画布。designArea 嵌套子槽目前为空（
      <code>PANEL_SLOT_CHILDREN.designArea = []</code>）。
    </p>
    <p>
      步骤：<strong>{{ stepLabel ?? "（无）" }}</strong> · 方向
      <code>{{ orientation }}</code>
    </p>
    <button type="button" @click="onSelectPanel()">选中面板根</button>
    <button type="button" @click="onToggleOrientation()">切换方向</button>
    <pre v-if="panel">{{ JSON.stringify(panel, null, 2) }}</pre>
    <p v-else class="jfs-muted">无活动面板。</p>
  </div>
</template>
