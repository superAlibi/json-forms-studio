---
title: Custom JSON Forms renderers
description: Source tutorial — demos may show JSON Forms custom render extras; packages do not ship them.
---

## Scope

`@jfs/core` and `@jfs/designer-*` **only produce and edit ui-schema**. They are not a JSON Forms renderer package and do not register custom controls.

Demos under `/demos/*/preview/` may **illustrate** multi-framework JSON Forms consumers. Use this guide when you want custom renderers in **your** host app.

## Typical host wiring

1. Export a JSON Forms bundle from the designer (`schema` + `uischema` / steps).
2. In the host, mount `@jsonforms/react` / `@jsonforms/vue` (or another official binding) with your renderer set.
3. Register custom renderers with JSON Forms `rankWith` / testers — this is **host** code, not `@jfs/*`.

```ts
// Host app — illustrative; not exported by @jfs packages
import { rankWith, scopeEndsWith } from "@jsonforms/core"
import { JsonForms } from "@jsonforms/react"
import { materialRenderers } from "@jsonforms/material-renderers"
import { RatingControl } from "./RatingControl"

const renderers = [
  ...materialRenderers,
  {
    tester: rankWith(5, scopeEndsWith("rating")),
    renderer: RatingControl,
  },
]

export function Form({ schema, uischema, data, onChange }) {
  return (
    <JsonForms
      schema={schema}
      uischema={uischema}
      data={data}
      renderers={renderers}
      onChange={onChange}
    />
  )
}
```

## How this relates to `defineRender`

| API | Belongs to | Customizes |
| --- | --- | --- |
| `@jfs/core` `defineRender` | Designer chrome | Left palette / design area / inspector |
| JSON Forms `renderers` | Host runtime | Form controls at fill-out time |

Do not confuse the two. Custom designer slots receive ui-schema editing context (`jsonSchema`, DnD guide, selection hierarchy, …). Custom JSON Forms renderers receive form data + schema at runtime.

## propsSchema tooling + optional companions

**Primary product** is `@jfs/props-schema` (Vite plugin). Install it in **your** monorepo, author a **UI component library** (directory of controls) with `propsToSchema(...)` exports, then optionally use or mirror `@jfs/jsonforms-nuxt-ui`.

**Founding scope:** serializable props only via `propsSchema` / `uiSchema.options`. Function props are intentionally unsupported. See [propsSchema Vite plugin](/guides/props-schema-vite-plugin/) and ADR-0016.

In-repo demo: file-ref lives **inside** `@jfs/jsonforms-nuxt-ui` (no separate `control-file-ref-*` package). Playground options consume `fileRefProps`.

```bash
pnpm --filter @jfs/playground dev
```

Open `http://127.0.0.1:4340`. See ADR-0015、ADR-0016，以及 `docs/spec/control-props-schema-adapter.md`。

## See also

- [defineRender](/guides/define-render/) — designer chrome slots
- [Vue · preview demo](/demos/vue-designer/preview/) — consumer preview nested in the Vue island
- [React · preview demo](/demos/react-designer/preview/) — consumer preview nested in the React island
- Upstream: [JSON Forms custom renderers](https://jsonforms.io/docs/tutorial/custom-renderers)
