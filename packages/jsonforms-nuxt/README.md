# `@jsonforms-studio/jsonforms-nuxt`

Nuxt UI **component library** for [JSON Forms](https://jsonforms.io/) — **one directory per control** under `src/controls/<type>/` (Vue JSON Forms component + business `*Props.ts` + `index` re-export), plus layouts. Separate from designer packages (`@jsonforms-studio/vue*`, `@jsonforms-studio/react-shadcn`).

## Authoring props (propsToSchema)

```ts
import { propsToSchema } from "@jsonforms-studio/props-schema"

export interface FileRefControlProps {
  /** @default 1 @minimum 1 @maximum 20 */
  maxUploads?: number
  /** @default "card" — OCR primary UI */
  presentation?: "card" | "list"
  /** @default true */
  dragEnabled?: boolean
  /** @default true — surface only; host runs OCR */
  ocrEnabled?: boolean
  /** @default "auto" */
  ocrLanguage?: "auto" | "zh" | "en"
  /** @default "id-card" */
  cardAspect?: "auto" | "id-card" | "a4"
  /** @default "image/*,application/pdf" */
  accept?: string
  /** @default true */
  showPreview?: boolean
}

export const fileRefProps = propsToSchema<FileRefControlProps>()
```

Consumers wire `@jsonforms-studio/props-schema`’s Vite plugin on **their** Vite/Nuxt config with directory `input` pointing at this library’s `src` (see playground `nuxt.config.ts`). This package’s own `vite.config.ts` does **not** register the plugin. Do **not** `export { propsSchema } from "./generated/..."`. Scan/cache artifacts default to the consuming project’s `node_modules/.props-schema` (gitignored) — never under package `src/`.

**Founding scope:** serializable props only — no function props / runtime callbacks via designer options (ADR-0016).

## Control folder layout

```text
src/controls/file-ref/
  FileRefControl.vue   # JSON Forms renderer + business field
  fileRefProps.ts      # serializable propsToSchema (not JSON Forms props)
  index.ts             # re-exports business props + component
  FileRefField.vue     # business UI (composed by the control)
```

Each control folder exports **business props + component** only — do not treat JSON Forms `rendererProps` as designer propsSchema.

## Exports

- `nuxtUiRenderers` — testers + renderers
- Per-control components + `*Props` markers (`fileRefProps`, `stringProps`, …)
- `cn`, locale helpers, file-ref value helpers

## Usage

```ts
import { JsonForms } from "@jsonforms/vue"
import { nuxtUiRenderers, fileRefProps } from "@jsonforms-studio/jsonforms-nuxt"

// Form preview / runtime:
//   <JsonForms :renderers="nuxtUiRenderers" ... />
//
// Designer Advanced options:
//   schema = fileRefProps (propsSchema), data = uiSchema.options,
//   renderers = nuxtUiRenderers → write back into options.
```
