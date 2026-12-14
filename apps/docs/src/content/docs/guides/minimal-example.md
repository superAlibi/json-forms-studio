---
title: 最简单示例
description: 几乎不自定义的最小可跑 DesignerShell 接入。
---

## 目标

挂载默认设计器壳：三栏布局，Sample / Import / Export 放在**宿主**工具栏，不传 `renderers` 覆盖。

## Vue · `@jfs/vue-nuxt`

```vue
<script setup lang="ts">
import { ref } from "vue"
import { createEmptyDocument, type DesignerDocument } from "@jfs/core"
import { DesignerShell } from "@jfs/vue-nuxt"

const doc = ref<DesignerDocument>(createEmptyDocument())
</script>

<template>
  <!-- Sample / Import / Export 属于宿主应用，不属于 DesignerShell -->
  <DesignerShell v-model:document="doc" />
</template>
```

默认 chrome：左 **palette**、中 **designArea**、右 **inspector**。不传 `renderers` → 各栏使用包内默认实现。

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

## 边界

- 包**只编辑 ui-schema**（绑定到既有 json-schema）。
- 设计器皮肤内**无表单预览**。预览在 playground / demo island，不进共享 Starlight chrome。
- 下一步定制：[左边面板](/guides/palette-slots/) → [中间面板](/guides/design-area-slots/) → [右边面板](/guides/inspector-slots/)。

## 外部示例

| 示例 | 位置 |
| --- | --- |
| Vue · 最简（独立全屏 demo layout） | [`/demos/vue-designer/`](/demos/vue-designer/) |
| React · 最简 | [`/demos/react-designer/`](/demos/react-designer/) |
| file-ref + propsSchema options（JSON Forms 消费方） | Playground `http://127.0.0.1:4340`（见仓库根 README） |
