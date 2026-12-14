# `@jsonforms-studio/vue-nuxt`

**Vue + Nuxt UI 设计器 chrome** — Tailwind skin over `@jsonforms-studio/vue`.

官方推荐的 Vue 宿主皮肤：在 headless `@jsonforms-studio/vue` 之上提供默认三栏（palette / canvas / inspector）。**只编辑 ui-schema**，不含 JSON Forms 表单预览。

## 安装

```bash
pnpm add @jsonforms-studio/vue-nuxt @jsonforms-studio/core vue @nuxt/ui
```

需已接好 Nuxt UI / Tailwind（peer：`vue`、`@nuxt/ui`）。会传递依赖 `@jsonforms-studio/vue` → `@jsonforms-studio/core`。

## 最短用法

```vue
<script setup lang="ts">
import { ref } from "vue"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/vue-nuxt"

const doc = ref<DesignerDocument>(createEmptyDocument())
</script>

<template>
  <DesignerShell v-model:document="doc" />
</template>
```

Sample / Import / Export 等产品工具栏由**宿主**实现，不属于 `DesignerShell`。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jsonforms-studio/vue`](../vue) | Headless 核心 |
| [`@jsonforms-studio/core`](../core) | 模型与扩展 API |
| [`@jsonforms-studio/props-schema`](../props-schema) | 高级 options 的 propsSchema |
| [`@jsonforms-studio/jsonforms-nuxt`](../jsonforms-nuxt) | 可选：用产出的 ui-schema 做表单预览 |
| [`@jsonforms-studio/react-shadcn`](../react-shadcn) | React 对照 chrome |

## 文档

- 快速开始：[getting-started](../../apps/docs/src/content/docs/guides/getting-started.md)
- 最简单示例：[minimal-example](../../apps/docs/src/content/docs/guides/minimal-example.md)
- 自定义三栏：[palette](../../apps/docs/src/content/docs/guides/palette-slots.md) / [design-area](../../apps/docs/src/content/docs/guides/design-area-slots.md) / [inspector](../../apps/docs/src/content/docs/guides/inspector-slots.md)
- 本地 docs：`pnpm --filter @jsonforms-studio/docs dev` → `http://127.0.0.1:4330`
