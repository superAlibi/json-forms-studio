# `@jsonforms-studio/props-schema`

**Primary product** of the json-forms-studio toolchain: a Vite plugin (and CLI) for **UI component libraries**.

## Founding scope（立项初衷）

Designer-facing props are **JSON-serializable only**. Function props and other runtime-memory bindings (callbacks, function slots, …) are **intentionally unsupported**. Configuration is `propsSchema` → `uiSchema.options` (ADR-0016).

## Author API (component library)

Do **not** hand-export generated schema modules. Export a `propsToSchema` marker; the Vite plugin scans the library **directory** and replaces the call with the generated schema:

```ts
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface FileRefControlProps {
  /** @default 1 @minimum 1 @maximum 20 */
  maxUploads?: number
}

/** Public export — after Vite, this value is the propsSchema object. */
export const fileRefProps = propsToSchema<FileRefControlProps>()
```

## Vite config (directory-oriented)

Subpath `@jsonforms-studio/props-schema/vite` resolves to built `dist/` (`prepare` / `pnpm --filter @jsonforms-studio/props-schema build`). Exports include `import` / `require` / `default` for Nuxt / jiti.

```ts
import { defineConfig } from "vite"
import { propsSchemaPlugin } from "@jsonforms-studio/props-schema/vite"

export default defineConfig({
  plugins: [
    propsSchemaPlugin({
      input: "src", // library source directory (not a single SFC)
      // output defaults to node_modules/.props-schema (consuming project)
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

## CLI

```bash
jfs-props-schema scan --input src
# artifacts → node_modules/.props-schema (override with --output)
```

## Runtime helpers (browser-safe)

String literal unions are emitted as JSON Schema `oneOf: [{ const, title }, …]` (not bare `enum`) so designer selects can show titles.

`@jsonforms-studio/props-schema/options` — helpers (`readOptionValue`, …) for seeding/coercing option values. Designer UIs should prefer JSON Forms over the generated propsSchema (see playground `PropsSchemaOptions`).

See `docs/adr/0016-control-props-schema-adapter-split.md`.
