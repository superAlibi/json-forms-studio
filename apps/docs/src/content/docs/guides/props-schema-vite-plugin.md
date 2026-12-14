---
title: propsSchema Vite plugin
description: Scan a UI component library directory for propsToSchema exports.
---

## Founding scope（立项初衷）

Designer-facing props are **JSON-serializable only**. Function props and other runtime-memory bindings are **intentionally unsupported**. Config is `propsSchema` → `uiSchema.options` (ADR-0016) — not a temporary gap.

## What we ship

`@jfs/props-schema` is the **primary product**: a Vite plugin that scans a **component library directory** for `propsToSchema(...)` exports and replaces them with generated JSON Schema.

A library is a **set of UI components**, not one component per package. Do **not** `export { propsSchema } from "./generated/propsSchema"`.

## Author API

```ts
import { propsToSchema } from "@jfs/props-schema"

export interface FileRefControlProps {
  /**
   * @default 1
   * @minimum 1
   * @maximum 20
   */
  maxUploads?: number
}

/** After Vite, this value is the propsSchema object. */
export const fileRefProps = propsToSchema<FileRefControlProps>()
```

## Vite config (directory `input` / `output`)

```ts
import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src", // library root directory
      // cache defaults to node_modules/.props-schema on the consuming project
    }),
  ],
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
    },
  },
})
```

## Flow

1. Install `@jfs/props-schema` in the consumer monorepo.
2. Configure the plugin on the UI library package (directory-oriented).
3. Export components + `propsToSchema` markers.
4. Optionally mirror `@jfs/jsonforms-nuxt` for JSON Forms testers.
5. Designer options: feed the marker export into JSON Forms (`@jfs/jsonforms-nuxt` renderers) and write changes into `uiSchema.options`.

## Designer options wiring

Register tester + renderer + business schema together:

```ts
defineOptionsRender({
  name: "file-ref-options",
  tester: rankWith(10, isSlot("options"), uiSchemaIsControl(), schemaFormatIs("file-ref")),
  renderer: PropsSchemaOptions,
  propsSchema: fileRefProps,
})
```

Tutorial: [Right panel (inspector)](/guides/inspector-slots/).

## In-repo demo

`@jfs/jsonforms-nuxt` hosts the file-ref control + `fileRefProps` (no separate `control-file-ref-*` package). Playground options use a generic JSON Forms consumer of `fileRefProps`:

```bash
pnpm --filter @jfs/playground dev
```

Open `http://127.0.0.1:4340`. Docs island: [`/demos/vue-designer/custom-options/`](/demos/vue-designer/custom-options/) (illustrative propsSchema panel).
