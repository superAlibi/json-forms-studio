# `@jfs/control-file-ref-nuxt-ui` (in-repo **demo**)

Minimal Nuxt UI control for JSON Schema `string` + `format: "file-ref"`.

This package exists so the studio playground / docs can show the full contract end-to-end. **Business controls normally live in the consumer’s own monorepo**, built with `@jfs/props-schema`’s Vite plugin. Do not treat this package as the start of a full UI library inside `json-forms-studio`.

**Founding scope:** designer-facing props are **serializable only** (`propsSchema` → `uiSchema.options`). Function props / runtime callbacks are out of scope by design — wire them in the host or adapter, not via options. See ADR-0016.

## Export contract

| Export | Meaning |
| --- | --- |
| `component` / `FileRefControl` | Vue control wrapping Nuxt UI |
| `propsSchema` | **Build-generated** JSON Schema from `FileRefControlProps` |

No JSON Forms `tester`. Adapters such as the optional companion `@jfs/jsonforms-nuxt-ui` register ranking and renderers.

## How propsSchema is generated

Vite config (same pattern consumers should copy):

```ts
import { propsSchemaPlugin } from "@jfs/props-schema/vite"

propsSchemaPlugin({
  input: "src/props.ts",
  interfaceName: "FileRefControlProps",
  outFile: "src/generated/propsSchema.ts",
})
```

This package also runs the CLI in npm scripts (`generate:props-schema`) so tests work without a Vite build step.

## Consumer pattern

In **your** monorepo:

1. Install `@jfs/props-schema` and wire the Vite plugin.
2. Author your control packages (`component` + generated `propsSchema`).
3. Optionally depend on or mirror `@jfs/jsonforms-nuxt-ui` for JSON Forms registration.
4. Point designer options panels at each control’s `propsSchema`.
