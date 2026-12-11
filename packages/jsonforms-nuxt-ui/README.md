# `@jfs/jsonforms-nuxt-ui`

Nuxt UI renderer set for [JSON Forms](https://jsonforms.io/). This package is a form consumer library. Designer packages (`@jfs/core`, `@jfs/vue`, `@jfs/vue-nuxt-ui`) only edit ui-schema and do not ship form preview.

Styles target Tailwind CSS. The package exports a shadcn-like `cn` helper (`clsx` + `tailwind-merge`).

## Exports

- `nuxtUiRenderers` — JSON Forms renderer entries for layouts (`VerticalLayout`, `HorizontalLayout`, `Group`) and controls (string, number, boolean, enum, array, `format: "file-ref"`, and a fallback).
- Control and layout components, plus `NuxtUiRendererEntry`.
- `readMaxUploads`, `parseFileRefs`, `serializeFileRefs` — file-ref value helpers. The file-ref control reads `options.maxUploads` from the control ui-schema (default `1`).
- `setJsonFormsNuxtUiLocale` — switch renderer strings between `en` and `zh`.
- `cn`.

## Usage

The host registers Nuxt UI and Tailwind, then passes the renderer set to `@jsonforms/vue`:

```ts
import { JsonForms } from "@jsonforms/vue"
import {
  nuxtUiRenderers,
  setJsonFormsNuxtUiLocale,
} from "@jfs/jsonforms-nuxt-ui"

setJsonFormsNuxtUiLocale("en")

// template:
// <JsonForms :data="data" :schema="schema" :uischema="uischema" :renderers="nuxtUiRenderers" />
```

A string field with `format: "file-ref"` renders the file-ref control. `options.maxUploads` on that control's ui-schema limits how many local file references the field keeps. Upload is stubbed: chosen names stay in the browser as `local:<filename>`.

The standalone playground at `apps/playground` consumes this package on port 4340.

Peer dependencies: `vue`, `@nuxt/ui`, `@jsonforms/core`, `@jsonforms/vue`.
