---
title: Right panel (inspector)
description: Nested general / options / rule first; whole inspector last; options consume propsSchema.
---

## Reading order

1. **Child slots** on the default inspector  
2. **Whole-panel** `inspector` override (disables all children)

```
inspector
├── general   ← basic / scalar fields
├── options   ← Advanced options (propsSchema → uiSchema.options)
└── rule      ← side-effect conditions (e.g. HIDE)
```

Selection-scoped testers and props always receive **`uiSchema` + resolved `jsonSchema`** (ADR-0013). Explicit `null` when nothing is selected or scope cannot resolve.

## Founding scope (options)

Configurable control props are **JSON-serializable only**. Function props and other memory-bound values are **intentionally unsupported**. The path is:

`propsSchema` (from `propsToSchema`) → designer options UI → **`uiSchema.options`**.

See [propsSchema Vite plugin](/guides/props-schema-vite-plugin/) and ADR-0016.

## 1. Child slots

### `general`

```ts
defineRender({
  name: "my-general",
  renderer: markRaw(MyGeneral),
  tester: rankWith(5, isSlot("general")),
})
```

### `options` + `propsSchema`

Prefer `defineOptionsRender` so tester + renderer + business schema travel together. After a match, the shell injects `propsSchema` into `OptionsSlotProps`:

```ts
import {
  defineOptionsRender,
  isSlot,
  rankWith,
  schemaFormatIs,
  uiSchemaIsControl,
} from "@jfs/core"
import { fileRefProps } from "@jfs/jsonforms-nuxt"
import { markRaw } from "vue"
import PropsSchemaOptions from "./PropsSchemaOptions.vue"

defineOptionsRender({
  name: "file-ref-options",
  renderer: markRaw(PropsSchemaOptions),
  propsSchema: fileRefProps, // business propsToSchema — not JSON Forms renderer props
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaFormatIs("file-ref"),
  ),
})
```

Generic options panels bind JSON Forms `data` to the selected Control’s `uiSchema.options` and call `onUpdateControl` on change.

### `rule`

```ts
defineRender({
  name: "my-rule",
  renderer: markRaw(MyRule),
  tester: rankWith(5, isSlot("rule")),
})
```

Child overrides apply **only** while the default inspector parent is active.

## 2. Whole right panel

```ts
defineRender({
  name: "custom-inspector",
  renderer: markRaw(CustomRightInspector),
  tester: rankWith(10, isSlot("inspector")),
})
```

You own the entire right column (`InspectorSlotProps`). Nested `general` / `options` / `rule` entries are **not** composed — including any `propsSchema` options registration.

## External examples

| Example | What it shows |
| --- | --- |
| [`/demos/vue-designer/custom-options/`](/demos/vue-designer/custom-options/) | Nested `options` slot (illustrative propsSchema panel) |
| [`/demos/vue-designer/custom-right/`](/demos/vue-designer/custom-right/) | Whole `inspector` override |
| [`/demos/react-designer/custom-right/`](/demos/react-designer/custom-right/) | Whole `inspector` (React) |
| Playground file-ref options | `pnpm --filter @jfs/playground dev` → `http://127.0.0.1:4340` — real `fileRefProps` + `PropsSchemaOptions` |

Preview stays in playground / demo islands — **not** in shared Starlight chrome.

## See also

- [Minimal example](/guides/minimal-example/)
- [Left panel](/guides/palette-slots/) · [Middle panel](/guides/design-area-slots/)
- [defineRender overview](/guides/define-render/)
- Spec: `docs/spec/control-props-schema-adapter.md`, `docs/spec/define-render-selection-context.md`
