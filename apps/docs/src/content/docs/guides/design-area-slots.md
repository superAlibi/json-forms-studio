---
title: 中间面板（designArea）
description: designArea 当前无子槽 — 通过整栏覆盖定制。
---

## 阅读顺序

与其它栏相同的叙述：**先子槽，再整面板**。

### 子槽现状

`PANEL_SLOT_CHILDREN.designArea` 为 **`[]`**。尚无 `header` / `canvas` 等嵌套 API。

| 能否定制？ | 方式 |
| --- | --- |
| 结构画布 | 整栏覆盖 `designArea` |
| 步骤 Tabs / 步骤标题行（Nuxt 皮肤） | **不**经 `defineRender` — 壳层 chrome |

不要假设 `@jsonforms-studio/core` 里不存在的子槽。若只需左右嵌套，见 [palette](/guides/palette-slots/) 与 [inspector](/guides/inspector-slots/)。

## 整栏中间面板

用 `isSlot("designArea")` 替换默认画布挂载点（`PanelCanvas`）：

```ts
import { defineRender, rankWith, isSlot } from "@jsonforms-studio/core"
import { markRaw } from "vue"
import MyCanvas from "./MyCanvas.vue"

defineRender({
  name: "custom-design-area",
  renderer: markRaw(MyCanvas),
  tester: rankWith(10, isSlot("designArea")),
})
```

### `DesignAreaSlotProps`（可复制形状）

```ts
type DesignAreaSlotProps = {
  doc: DesignerDocument
  panel: PanelNode | undefined
  selection: SelectionPath | null
  stepLabel?: string
  orientation: LayoutOrientation
  onDrop: (payload: DragPayload, target: DropTarget) => void
  onSelect: (path: SelectionPath | null) => void
  onRemove: (path: string) => void
  onReject: (message: string) => void
  onSelectPanel: () => void
  onToggleOrientation: () => void
}
```

### Vue 宿主

```vue
<script setup lang="ts">
import { DesignerShell, defineRender, rankWith, isSlot } from "@jsonforms-studio/vue-nuxt"
import { markRaw } from "vue"
import MyCanvas from "./MyCanvas.vue"

const renderers = [
  defineRender({
    name: "custom-design-area",
    renderer: markRaw(MyCanvas),
    tester: rankWith(10, isSlot("designArea")),
  }),
]
</script>

<template>
  <DesignerShell v-model:document="doc" :renderers="renderers" />
</template>
```

因 designArea 无子槽，整栏覆盖不会「关掉」嵌套 designArea 子槽——本来就没有。同一条**覆盖父则子失效**规则仍适用于 `palette` 与 `inspector`。

## 外部示例

| 示例 | 展示内容 |
| --- | --- |
| [`/demos/vue-designer/custom-design-area/`](/demos/vue-designer/custom-design-area/) | 整栏 `designArea`（Vue） |
| [`/demos/vue-designer/`](/demos/vue-designer/) | 默认画布对照 |
| Playground | 端到端设计器 + JSON Forms 预览 — `http://127.0.0.1:4340` |

下一步：[右边面板（inspector）](/guides/inspector-slots/)。
