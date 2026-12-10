---
title: defineRender
description: Customize palette, design area, and inspector via @jfs/core.
---

## Naming

[json-schema-editor](https://github.com/superAlibi/json-schema-editor) exposes `defineRendererEntry` in `@jse/ui-schema`.  
**JSON Forms Studio** uses the same extension pattern under the preferred name **`defineRender`** (alias: `defineRendererEntry`).

v1 slots are coarse designer chrome panes:

- `palette`
- `designArea`
- `inspector`

## API shape

```ts
import {
  defineRender,
  rankWith,
  isSlot,
  dispatchRenderer,
  type DesignerRendererEntry,
} from "@jfs/core"

const renderers: DesignerRendererEntry[] = [
  defineRender({
    name: "my-palette",
    renderer: MyPaletteComponent,
    tester: rankWith(5, isSlot("palette")),
  }),
]
```

Dispatch (JSON Forms semantics): highest tester rank ≥ 0 wins; ties prefer the later entry.

```ts
const entry = dispatchRenderer(renderers, { slot: "palette" })
```

Also available: `createRenderRegistry`, `mergeRendererEntries`, `NOT_APPLICABLE`.

## Host usage

### Vue

```vue
<script setup lang="ts">
import { DesignerShell, defineRender, rankWith, isSlot } from "@jfs/designer-vue"
import { markRaw } from "vue"
import MyPalette from "./MyPalette.vue"

const renderers = [
  defineRender({
    name: "my-palette",
    renderer: markRaw(MyPalette),
    tester: rankWith(5, isSlot("palette")),
  }),
]
</script>

<template>
  <DesignerShell :renderers="renderers" />
</template>
```

### React

```tsx
import { DesignerShell, defineRender, rankWith, isSlot } from "@jfs/designer-react"
import { MyPalette } from "./MyPalette"

const renderers = [
  defineRender({
    name: "my-palette",
    renderer: MyPalette,
    tester: rankWith(5, isSlot("palette")),
  }),
]

export function App() {
  return <DesignerShell renderers={renderers} />
}
```

See ADR-0008 in the repository `docs/adr/` for the decision record.

## Live demos

Designer demos use a **separate full-bleed layout** (not this docs chrome):

- [Vue designer](/demos/vue-designer/)
- [React designer](/demos/react-designer/)
