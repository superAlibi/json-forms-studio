---
title: defineRender overview
description: Slot map, nesting rule, and links into the tutorial path.
---

## Naming

[json-schema-editor](https://github.com/superAlibi/json-schema-editor) exposes `defineRendererEntry` in `@jse/ui-schema`.  
**JSON Forms Studio** uses **`defineRender`** (alias: `defineRendererEntry`). Options helpers: **`defineOptionsRender`** (requires business `propsSchema`).

## Slot map

```mermaid
flowchart TB
  subgraph chrome["DesignerShell"]
    direction LR
    palette["palette"]
    designArea["designArea"]
    inspector["inspector"]
  end

  palette --> container["container"]
  palette --> property["property"]
  inspector --> general["general"]
  inspector --> options["options"]
  inspector --> rule["rule"]
```

```
palette
├── container   (default palette only)
└── property    (default palette only)
designArea      (no children today)
inspector
├── general
├── options     (+ propsSchema → uiSchema.options)
└── rule
```

**Critical rule:** overriding the whole parent (`palette` / `inspector`) deactivates that parent's child slots (ADR-0014).

## Tutorial (preferred reading order)

1. [Minimal example](/guides/minimal-example/)
2. [Left panel](/guides/palette-slots/) — child → whole  
3. [Middle panel](/guides/design-area-slots/) — whole (no children)  
4. [Right panel](/guides/inspector-slots/) — child → whole; options + propsSchema  

Selection-scoped slots always include **`uiSchema` + resolved `jsonSchema`** (ADR-0013). Founding scope: **no function props** via options (ADR-0016).

## API sketch

```ts
import {
  defineRender,
  defineOptionsRender,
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

Dispatch: highest tester rank ≥ 0 wins; ties prefer the later entry.

Also: `createRenderRegistry`, `mergeRendererEntries`, `resolvePanelSlotRenderers`, `NOT_APPLICABLE`.

## Live demos

Independent full-bleed layout (not this docs chrome):

- [Vue · minimal](/demos/vue-designer/)
- [Vue · property child](/demos/vue-designer/custom-property/)
- [Vue · whole left](/demos/vue-designer/custom-left/)
- [Vue · designArea](/demos/vue-designer/custom-design-area/)
- [Vue · options child](/demos/vue-designer/custom-options/)
- [Vue · whole right](/demos/vue-designer/custom-right/)
- Playground (propsSchema options): `http://127.0.0.1:4340`
