---
title: Left panel (palette)
description: Customize palette child slots first, then the whole left panel.
---

## Reading order

1. **Child slots** while the default parent stays in place  
2. **Whole-panel** override — this **deactivates** that parent's children  

Critical rule (ADR-0014): overriding `palette` disables `container` and `property`.

```
palette
├── container   ← child (default palette only)
└── property    ← child (default palette only)
```

## 1. Child slots

Keep the default left chrome; replace only the containers strip or the property tree.

### Replace containers strip

```ts
import { defineRender, rankWith, isSlot } from "@jfs/core"
import { markRaw } from "vue"
import MyContainers from "./MyContainers.vue"

defineRender({
  name: "my-containers",
  renderer: markRaw(MyContainers),
  tester: rankWith(5, isSlot("container")),
})
```

`ContainerSlotProps`: `containers`, `dnd`.

### Replace property tree

```ts
defineRender({
  name: "my-property-tree",
  renderer: markRaw(MyPropertyTree),
  tester: rankWith(5, isSlot("property")),
})
```

`PropertySlotProps`: `propertyTree`, `hasSchema`, `usedScopeCounts`, `jsonSchema` (document **root**), `dnd`.

### Host wiring (Vue)

```vue
<script setup lang="ts">
import { DesignerShell, defineRender, rankWith, isSlot } from "@jfs/vue-nuxt"
import { markRaw } from "vue"
import MyPropertyTree from "./MyPropertyTree.vue"

const renderers = [
  defineRender({
    name: "my-property-tree",
    renderer: markRaw(MyPropertyTree),
    tester: rankWith(5, isSlot("property")),
  }),
]
</script>

<template>
  <DesignerShell v-model:document="doc" :renderers="renderers" />
</template>
```

Child overrides only compose when **no** higher-rank `isSlot("palette")` entry wins.

## 2. Whole left panel

```ts
defineRender({
  name: "custom-palette",
  renderer: markRaw(CustomLeftPalette),
  tester: rankWith(10, isSlot("palette")),
})
```

You receive full `PaletteSlotProps` (`jsonSchema`, `containers`, `dnd`, property tree, …) and must render the entire left column. Nested `container` / `property` entries are **not** composed.

## External examples

| Example | What it shows |
| --- | --- |
| [`/demos/vue-designer/custom-property/`](/demos/vue-designer/custom-property/) | Child slot `property` only |
| [`/demos/vue-designer/custom-left/`](/demos/vue-designer/custom-left/) | Whole `palette` override |
| [`/demos/react-designer/custom-left/`](/demos/react-designer/custom-left/) | Whole `palette` (React) |

Next: [Middle panel (designArea)](/guides/design-area-slots/).
