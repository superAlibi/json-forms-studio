---
title: Minimal example
description: Smallest runnable DesignerShell host with the default chrome.
---

## Goal

Mount the default designer shell with almost no customization — three panes, sample schema loaders in the **host** toolbar, no `renderers` overrides.

## Install (workspace)

```bash
pnpm install
pnpm --filter @jfs/core build
pnpm --filter @jfs/docs dev
```

Docs prefer `http://127.0.0.1:4330`.

## Vue · `@jfs/vue-nuxt`

```vue
<script setup lang="ts">
import { ref } from "vue"
import { createEmptyDocument, type DesignerDocument } from "@jfs/core"
import { DesignerShell } from "@jfs/vue-nuxt"

const doc = ref<DesignerDocument>(createEmptyDocument())
</script>

<template>
  <!-- Sample / Import / Export belong in the host app, not DesignerShell -->
  <DesignerShell v-model:document="doc" />
</template>
```

Default chrome: left **palette**, center **designArea**, right **inspector**. No `renderers` prop → every pane uses the package default.

## React · `@jfs/react-shadcn`

```tsx
import { useState } from "react"
import { createEmptyDocument, type DesignerDocument } from "@jfs/core"
import { DesignerShell } from "@jfs/react-shadcn"

export function App() {
  const [doc, setDoc] = useState<DesignerDocument>(createEmptyDocument())
  return (
    <DesignerShell document={doc} onDocumentChange={setDoc} />
  )
}
```

## Boundaries

- Packages **only edit ui-schema** (bound to an existing json-schema).
- **No form preview** inside designer skins. Preview lives in playground / demo islands — not in shared Starlight chrome.
- Customize panes next: [Left panel](/guides/palette-slots/) → [Middle panel](/guides/design-area-slots/) → [Right panel](/guides/inspector-slots/).

## External examples

| Example | Where |
| --- | --- |
| Vue · minimal (full-bleed demo layout) | [`/demos/vue-designer/`](/demos/vue-designer/) |
| React · minimal | [`/demos/react-designer/`](/demos/react-designer/) |
| file-ref + propsSchema options (JSON Forms consumer) | Playground `pnpm --filter @jfs/playground dev` → `http://127.0.0.1:4340` |
