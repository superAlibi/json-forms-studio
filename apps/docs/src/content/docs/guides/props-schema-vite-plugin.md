---
title: propsSchema Vite plugin
description: Primary toolchain — generate serializable propsSchema; function props are out of scope by design.
---

## Founding scope（立项初衷）

This library’s UI control configuration **intentionally does not support** function props or other values deeply bound to runtime memory (callbacks, `on*` handlers, function slots, closures, live component instances, …).

Designer output is serializable **ui-schema**. Configuration must round-trip through JSON. That is why the config surface is **`propsSchema`** (a JSON Schema of serializable props) written into `uiSchema.options`. Excluding functions / slots / events from generation is the **product use range**, not a temporary gap.

Wire callbacks in the host or in an optional JSON Forms adapter — never through designer options.

See [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md).

## What we ship

`@jfs/props-schema` is the **primary product**: a Vite plugin (and CLI) that turns TypeScript props interfaces into a build-generated `propsSchema`. The studio/designer consumes that schema for options panels.

Business control packages usually live in **your** monorepo. This repository keeps only a minimal demo control plus optional `@jfs/jsonforms-*` companion adapters.

## Flow

1. Install `@jfs/props-schema` in the consumer monorepo.
2. Configure `propsSchemaPlugin` in the control package’s Vite config.
3. Author `component` + **serializable** props interface; build emits `propsSchema`.
4. Export only `component` + generated `propsSchema` (no tester).
5. Optionally use or mirror `@jfs/jsonforms-nuxt-ui` for custom JSON Forms renderers.
6. Designer options panels read `propsSchema` and write `uiSchema.options`.

## Vite config

```ts
import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src/props.ts",
      interfaceName: "MyControlProps",
      outFile: "src/generated/propsSchema.ts",
    }),
  ],
})
```

Functions, slots, and events are excluded by founding scope. Full contract: `docs/spec/control-props-schema-adapter.md`.

## Demo

```bash
pnpm --filter @jfs/playground dev
```

`http://127.0.0.1:4340` — file-ref options come from the generated schema; the companion adapter owns the runtime tester.
