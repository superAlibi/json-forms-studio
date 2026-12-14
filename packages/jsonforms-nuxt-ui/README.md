# `@jfs/jsonforms-nuxt-ui` (optional **companion**)

JSON Forms **adapter** themed with [Nuxt UI](https://ui.nuxt.com/). This package is an **optional companion** published beside the studio toolchain — **not** part of `@jfs/props-schema`.

- **Tooling** (`@jfs/props-schema`): Vite plugin / CLI that generates `propsSchema` for control packages in **consumer** monorepos.
- **This package**: shows how to own `tester` ranking and wrap a business control (`component` + `uiSchema.options`).
- Hosts can skip this package and build the same adapter pattern for any UI library.

Designer packages stay ui-schema-only and do not ship form preview.

## Exports

- `nuxtUiRenderers` — layouts + controls, including `format: "file-ref"` (rank 6) wrapping the in-repo demo `@jfs/control-file-ref-nuxt-ui`.
- Control / layout components, `cn`, locale helpers.
- File-ref value helpers re-exported from the demo control’s `/file-ref` subpath.

## Usage

```ts
import { JsonForms } from "@jsonforms/vue"
import {
  nuxtUiRenderers,
  setJsonFormsNuxtUiLocale,
} from "@jfs/jsonforms-nuxt-ui"

setJsonFormsNuxtUiLocale("en")
// <JsonForms ... :renderers="nuxtUiRenderers" />
```

Designer options should still come from each control’s **generated** `propsSchema` (see `@jfs/props-schema`), not from this adapter. That schema is **serializable props only** — function props / runtime callbacks are out of founding scope (ADR-0016); wire them here in the adapter if needed.

Playground: `pnpm --filter @jfs/playground dev` → `http://127.0.0.1:4340`.

Docs: `docs/adr/0016-control-props-schema-adapter-split.md`, `docs/spec/control-props-schema-adapter.md`.
