# `@jfs/props-schema`

**Primary product** of the json-forms-studio toolchain: a Vite build plugin (and CLI) that turns TypeScript **props interfaces** into a JSON Schema `propsSchema` for business control packages.

## Founding scope（立项初衷）

UI control packages in this ecosystem **do not support** function props or other values deeply bound to runtime memory (callbacks, event handlers, function slots, closures, live instances, …).

Configuration must live in serializable **`uiSchema.options`**. That is why the surface is **`propsSchema`** — a JSON Schema of serializable props — not a full Vue/React prop bag. Skipping functions / slots / events in the generator is **intentional product scope**, not a backlog item. Attach runtime callbacks in the host or JSON Forms adapter instead.

You typically install this in **your** monorepo. Control packages live there; this package does not try to host your entire UI library.

Studio / designer packages consume the generated `propsSchema` for options panels. Optional `@jfs/jsonforms-*` companions show how to register JSON Forms testers — they are **not** merged into this tool.

## Usage flow

1. Install `@jfs/props-schema` in the consumer monorepo.
2. Wire `propsSchemaPlugin` into the control package’s `vite.config`.
3. Author a **serializable** props interface + UI `component`; build emits `propsSchema`.
4. Export only `component` + generated `propsSchema` (no tester, no hand-written schema).
5. Optionally use or mirror `@jfs/jsonforms-*` for custom JSON Forms renderers.
6. Designer options panels read `propsSchema` and write `uiSchema.options`.

## Vite plugin (recommended)

```ts
import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src/props.ts",
      interfaceName: "FileRefControlProps",
      outFile: "src/generated/propsSchema.ts",
    }),
  ],
})
```

Functions, slots, and event handlers are out of scope. Vue binding props such as `modelValue` / `class` / `style` are skipped by default.

## CLI

```bash
jfs-props-schema generate \
  --input src/props.ts \
  --interface FileRefControlProps \
  --out src/generated/propsSchema.ts \
  --title FileRefControlProps
```

## Runtime helpers (browser-safe)

Import from `@jfs/props-schema/options` only (do not pull the Node generate path into the browser):

- `listOptionFields`
- `readOptionValue`
- `coerceOptionInput`

See `docs/adr/0016-control-props-schema-adapter-split.md` and `docs/spec/control-props-schema-adapter.md`.
