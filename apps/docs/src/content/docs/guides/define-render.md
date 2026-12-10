---
title: defineRender
description: Customize palette, design area, and inspector via @jfs/core.
---

## Naming

[json-schema-editor](https://github.com/superAlibi/json-schema-editor) exposes `defineRendererEntry` in `@jse/ui-schema`.  
**JSON Forms Studio** uses the same extension pattern under the preferred name **`defineRender`** (alias: `defineRendererEntry`).

**Designer component slots** (via `defineRender` + `DesignerShell` `renderers`) — **not** Astro/`<slot>` layout slots:

- `palette` (left)
- `designArea` (center)
- `inspector` (right, whole panel)
- `options` / `rule` (granular groups inside the **default** inspector)

Custom left/right demos register replacements with `defineRender({ tester: rankWith(..., isSlot("palette"|"inspector")), renderer })`. `DesignerShell` dispatches and passes the slot props below into that renderer. Selection-scoped slots always include **`uiSchema` + resolved `jsonSchema`** on both the tester context and renderer props (ADR-0013).

Packages still **only edit ui-schema**. Replacing a designer slot customizes chrome; it does not add JSON Forms runtime features. For custom JSON Forms control renderers, see [Custom JSON Forms renderers](/guides/custom-json-forms-renderers/).

## Slot props hosts receive

### Left · `palette` (`PaletteSlotProps`)

| Prop | Purpose |
| --- | --- |
| `jsonSchema` | Original **document root** json-schema (not mutated by the designer) |
| `containers` | Available grouping containers + allowed drop targets |
| `dnd` | How DnD should work (`summary`, `rules`, MIME, payload kinds) |
| `propertyTree` / `hasSchema` / `usedScopeCounts` | Schema property tree + used-scope badges |

### Right · `inspector` / `options` / `rule` (`SelectionScopedSlotProps`)

| Prop | Purpose |
| --- | --- |
| `uiSchema` | Selected ui-schema node (`type`, Control `scope` / `options` / `rule`, …); `null` if none |
| `jsonSchema` | Schema fragment resolved from Control `scope` (detail → array `items`); explicit `null` if N/A or unresolved |
| `selectionHierarchy` | Hierarchy levels from panel root → selection in the UI edit area |
| `selectionType` | Selected node `type` (`VerticalLayout`, `Group`, `Control`, …) |
| `availablePropertiesSchema` | JSON Schema of properties editable for that type |
| `doc` / `selection` + update callbacks | Document + patches |

Helpers: `buildSelectionHierarchy`, `selectionTypeOf`, `buildAvailablePropertiesSchema`, `resolveSelectedUiSchema`, `resolveSelectedJsonSchema`, `buildSelectionRenderContext`, `DEFAULT_PALETTE_CONTAINERS`, `DEFAULT_PALETTE_DND_GUIDE`.

Tester helpers for ranking: `uiSchemaIsControl`, `uiSchemaTypeIs`, `schemaFormatIs`, `schemaTypeIs`.

### Granular options override (file-ref example)

```ts
defineRender({
  name: "file-ref-options",
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaFormatIs("file-ref"),
  ),
  renderer: FileRefOptions, // edit options.maxUploads, etc.
})
```

Whole-panel `inspector` override still wins when its rank matches; use `options`/`rule` when you only need to replace one advanced group.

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
  <!-- App toolbar (sample/import/export) stays outside DesignerShell -->
  <DesignerShell v-model:document="doc" :renderers="renderers" />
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
  // App toolbar (sample/import/export) stays outside DesignerShell
  return (
    <DesignerShell
      document={doc}
      onDocumentChange={setDoc}
      renderers={renderers}
    />
  )
}
```

See ADR-0008 in the repository `docs/adr/` for the decision record.

## Live demos

Designer demos use a **separate full-bleed layout** (not this docs chrome). Preview is nested under each framework island:

- [Vue · minimal](/demos/vue-designer/)
- [Vue · custom left](/demos/vue-designer/custom-left/)
- [Vue · custom right](/demos/vue-designer/custom-right/)
- [Vue · preview](/demos/vue-designer/preview/)
- [React · minimal](/demos/react-designer/)
- [React · custom left](/demos/react-designer/custom-left/)
- [React · custom right](/demos/react-designer/custom-right/)
- [React · preview](/demos/react-designer/preview/)
