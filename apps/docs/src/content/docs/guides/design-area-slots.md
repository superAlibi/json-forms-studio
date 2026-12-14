---
title: Middle panel (designArea)
description: designArea has no child slots today — customize via whole-panel override.
---

## Reading order

Same narrative as the other panes: **children first, then whole panel**.

### Child slots today

`PANEL_SLOT_CHILDREN.designArea` is **`[]`**. There is no `header` / `canvas` nested API yet.

| Still customizable? | How |
| --- | --- |
| Structure canvas | Whole-panel `designArea` override |
| Step Tabs / step title row (Nuxt skin) | **Not** via `defineRender` — shell chrome |

Do not assume child slots that are not in `@jfs/core`. If you only need left/right nesting, see [palette](/guides/palette-slots/) and [inspector](/guides/inspector-slots/).

## Whole middle panel

Replace the default canvas mount (`PanelCanvas`) with `isSlot("designArea")`:

```ts
import { defineRender, rankWith, isSlot } from "@jfs/core"
import { markRaw } from "vue"
import MyCanvas from "./MyCanvas.vue"

defineRender({
  name: "custom-design-area",
  renderer: markRaw(MyCanvas),
  tester: rankWith(10, isSlot("designArea")),
})
```

### `DesignAreaSlotProps` (copy-ready shape)

```ts
type DesignAreaSlotProps = {
  doc: DesignerDocument
  panel: PanelNode | undefined
  selection: SelectionPath | null
  stepLabel?: string
  orientation: LayoutOrientation
  onDrop: (payload: DragPayload, target: DropTarget) => void
  onSelect: (path: SelectionPath | null) => void
  onRemove: (path: string) => void
  onReject: (message: string) => void
  onSelectPanel: () => void
  onToggleOrientation: () => void
}
```

### Vue host

```vue
<script setup lang="ts">
import { DesignerShell, defineRender, rankWith, isSlot } from "@jfs/vue-nuxt"
import { markRaw } from "vue"
import MyCanvas from "./MyCanvas.vue"

const renderers = [
  defineRender({
    name: "custom-design-area",
    renderer: markRaw(MyCanvas),
    tester: rankWith(10, isSlot("designArea")),
  }),
]
</script>

<template>
  <DesignerShell v-model:document="doc" :renderers="renderers" />
</template>
```

Because there are no designArea children, a whole-panel override does not “turn off” nested designArea slots — there are none. The same **parent-override disables children** rule still applies to `palette` and `inspector`.

## External examples

| Example | What it shows |
| --- | --- |
| [`/demos/vue-designer/custom-design-area/`](/demos/vue-designer/custom-design-area/) | Whole `designArea` override (Vue) |
| [`/demos/vue-designer/`](/demos/vue-designer/) | Default canvas for comparison |
| Playground | End-to-end designer + JSON Forms preview — `http://127.0.0.1:4340` |

Next: [Right panel (inspector)](/guides/inspector-slots/).
