---
title: 最简单示例
description: 几乎不自定义的最小可跑 DesignerShell 接入。
---

## 目标

挂载默认设计器壳：三栏布局，Sample / Import / Export 放在**宿主**工具栏，不传 `renderers` 覆盖。

## Vue · `@jsonforms-studio/vue-nuxt`

```vue
<script setup lang="ts">
import { ref } from "vue"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/vue-nuxt"

const doc = ref<DesignerDocument>(createEmptyDocument())
</script>

<template>
  <!-- Sample / Import / Export 属于宿主应用，不属于 DesignerShell -->
  <DesignerShell v-model:document="doc" />
</template>
```

默认 chrome：左 **palette**、中 **designArea**、右 **inspector**。不传 `renderers` → 各栏使用包内默认实现。

## React · `@jsonforms-studio/react-shadcn`

```tsx
import { useState } from "react"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/react-shadcn"

export function App() {
  const [doc, setDoc] = useState<DesignerDocument>(createEmptyDocument())
  return (
    <DesignerShell document={doc} onDocumentChange={setDoc} />
  )
}
```

## 边界

1. 本包本身只用来编辑 [JSON Forms](https://jsonforms.io/) 的 **ui-schema**，并且依赖你已经准备好的 **json-schema**（设计器不会从零生成 schema）。
2. 设计器**没有内置表单预览**。若要预览，请应用本包产出的 ui-schema，并自行安装、接入 JSON Forms 做预览。
3. json-schema 可与 [json-schema-editor](https://github.com/superAlibi/json-schema-editor) 形成闭环：在那边编辑 schema，再交给本设计器编辑 ui-schema。

## 外部示例

| 示例 | 位置 |
| --- | --- |
| Vue · 最简（独立全屏 demo layout） | [`/demos/vue-designer/`](/demos/vue-designer/) |
| React · 最简 | [`/demos/react-designer/`](/demos/react-designer/) |
| file-ref + propsSchema options（JSON Forms 消费方） | Playground `http://127.0.0.1:4340`（见仓库根 README） |

深度定制三栏见 [自定义渲染](/guides/palette-slots/)：[左边面板](/guides/palette-slots/) → [中间面板](/guides/design-area-slots/) → [右边面板](/guides/inspector-slots/)。
