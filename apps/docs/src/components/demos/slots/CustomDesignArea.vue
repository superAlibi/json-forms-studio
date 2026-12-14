<script setup lang="ts">
import type { DesignAreaSlotProps } from "@jfs/core"

defineProps<DesignAreaSlotProps>()
</script>

<template>
  <div class="jfs-custom-slot" data-testid="custom-design-area">
    <h2>Custom <code>designArea</code></h2>
    <p class="jfs-muted">
      Whole-panel override of the center canvas. Nested designArea child slots
      are empty today (<code>PANEL_SLOT_CHILDREN.designArea = []</code>).
    </p>
    <p>
      Step: <strong>{{ stepLabel ?? "(none)" }}</strong> · orientation
      <code>{{ orientation }}</code>
    </p>
    <button type="button" @click="onSelectPanel()">Select panel root</button>
    <button type="button" @click="onToggleOrientation()">Toggle orientation</button>
    <pre v-if="panel">{{ JSON.stringify(panel, null, 2) }}</pre>
    <p v-else class="jfs-muted">No active panel.</p>
  </div>
</template>
