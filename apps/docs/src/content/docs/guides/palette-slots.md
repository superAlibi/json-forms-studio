---
title: 左边面板（palette）
description: 先定制 palette 子槽，再整栏覆盖左栏。
---

## 阅读顺序

1. **子槽**：父面板保持默认  
2. **整栏覆盖**：会**停用**该父下的子槽  

关键规则（ADR-0014）：覆盖 `palette` 后，`container` / `property` 不再组合。

```
palette
├── container   ← 子槽（仅默认 palette）
└── property    ← 子槽（仅默认 palette）
```

## 1. 子槽

保留默认左栏 chrome，只替换容器条或属性树。

### 替换容器条

```ts
import { defineRender, rankWith, isSlot } from "@jsonforms-studio/core"
import { markRaw } from "vue"
import MyContainers from "./MyContainers.vue"

defineRender({
  name: "my-containers",
  renderer: markRaw(MyContainers),
  tester: rankWith(5, isSlot("container")),
})
```

`ContainerSlotProps`：`containers`、`dnd`。

### 替换属性树

```ts
defineRender({
  name: "my-property-tree",
  renderer: markRaw(MyPropertyTree),
  tester: rankWith(5, isSlot("property")),
})
```

`PropertySlotProps`：`propertyTree`、`hasSchema`、`usedScopeCounts`、`jsonSchema`（文档**根**）、`dnd`。

### 宿主接线（Vue）

```vue
<script setup lang="ts">
import { DesignerShell, defineRender, rankWith, isSlot } from "@jsonforms-studio/vue-nuxt"
import { markRaw } from "vue"
import MyPropertyTree from "./MyPropertyTree.vue"

const renderers = [
  defineRender({
    name: "my-property-tree",
    renderer: markRaw(MyPropertyTree),
    tester: rankWith(5, isSlot("property")),
  }),
]
</script>

<template>
  <DesignerShell v-model:document="doc" :renderers="renderers" />
</template>
```

仅当**没有**更高 rank 的 `isSlot("palette")` 条目胜出时，子槽才会组合。

## 2. 整栏左面板

```ts
defineRender({
  name: "custom-palette",
  renderer: markRaw(CustomLeftPalette),
  tester: rankWith(10, isSlot("palette")),
})
```

你会收到完整 `PaletteSlotProps`（`jsonSchema`、`containers`、`dnd`、属性树等），并自行渲染整列左栏。嵌套的 `container` / `property` **不会**再组合。

## 外部示例

| 示例 | 展示内容 |
| --- | --- |
| [`/demos/vue-designer/custom-property/`](/demos/vue-designer/custom-property/) | 仅子槽 `property` |
| [`/demos/vue-designer/custom-left/`](/demos/vue-designer/custom-left/) | 整栏 `palette` |
| [`/demos/react-designer/custom-left/`](/demos/react-designer/custom-left/) | 整栏 `palette`（React） |

下一步：[中间面板（designArea）](/guides/design-area-slots/)。
