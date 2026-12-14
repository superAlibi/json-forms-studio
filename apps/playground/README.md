# `@jsonforms-studio/playground`

Standalone Nuxt app for the `file-ref` chain. It hosts the Nuxt UI designer and consumes `@jsonforms-studio/jsonforms-nuxt`, the Nuxt UI JSON Forms renderer library.

This app is intentionally outside Astro islands so Nuxt UI and JSON Forms run in a normal Nuxt host. It does not start or depend on the Astro docs site.

## Run

From the repository root:

```bash
pnpm install
pnpm --filter @jsonforms-studio/core build
pnpm --filter @jsonforms-studio/playground dev
```

Open http://127.0.0.1:4340

A host can pass the locale with the query string: `?locale=en` or `?locale=zh`. The same code is forwarded to `DesignerShell` as its `locale` prop. The header switch changes English and 中文 for designer labels, playground chrome, and the form demo.

The **Samples** bar loads one of three cases into the designer and the preview: the file-ref chain, a nested object, and arrays. **Load sample** reloads the case that is currently selected.

## What it shows

1. The file-ref sample schema includes string properties with `format: "file-ref"`.
2. Selecting that control replaces Advanced options via `defineRender` on the `options` slot. The panel is a generic JSON Forms consumer of `fileRefProps` (`@jsonforms-studio/jsonforms-nuxt` renderers); edits write into `uiSchema.options` (maxUploads, presentation, drag, OCR, …).
3. The preview passes the active step ui-schema into JSON Forms via `@jsonforms-studio/jsonforms-nuxt`. The file-ref renderer reads `format: "file-ref"` and serializable options (card OCR UI, drag, …).
4. The object sample has an `address` object with nested `geo` properties. A saved flattened `Group` still opens with those fields side by side. Dropping Address onto the canvas creates an Address `Group` and keeps Coordinates as a nested `Group`. The preview renders each nested field as an editable input.
5. The array sample has `tags` (array of strings) and `contacts` (array of objects with `options.detail`). The preview renders each item, lets you edit item fields, and can add or remove items.

File upload is stubbed: chosen files stay in the browser as `local:<filename>` references. Nothing is uploaded to a server.

Designer packages still only edit ui-schema. Preview lives in this playground.
