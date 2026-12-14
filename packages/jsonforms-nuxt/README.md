# `@jfs/jsonforms-nuxt`

Nuxt UI **component library** for [JSON Forms](https://jsonforms.io/) — a **directory of controls/layouts**, not a one-file package. Separate from designer packages (`@jfs/vue*`, `@jfs/react-shadcn`).

## Authoring props (propsToSchema)

```ts
import { propsToSchema } from "@jfs/props-schema"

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

Wire `@jfs/props-schema`’s Vite plugin with **directory** `input` / optional `output` (see `vite.config.ts`). Do **not** `export { propsSchema } from "./generated/..."`.

**Founding scope:** serializable props only — no function props / runtime callbacks via designer options (ADR-0016).

## Exports

- `nuxtUiRenderers` — testers + renderers
- Control components (`FileRefField`, `FileRefControl`, …)
- `fileRefProps` — `propsToSchema` marker (schema after Vite)
- `cn`, locale helpers, file-ref value helpers

## Usage

```ts
import { JsonForms } from "@jsonforms/vue"
import { nuxtUiRenderers, fileRefProps } from "@jfs/jsonforms-nuxt"

// Form preview / runtime:
//   <JsonForms :renderers="nuxtUiRenderers" ... />
//
// Designer Advanced options:
//   schema = fileRefProps (propsSchema), data = uiSchema.options,
//   renderers = nuxtUiRenderers → write back into options.
```
