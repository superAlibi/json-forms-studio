# `@jsonforms-studio/vue`

**Headless Vue 3 设计器核心** — state, slots, DnD, i18n; no UI library.

提供无头设计器行为与插槽分发，**不绑定** Nuxt UI / shadcn / JSON Forms 渲染器。日常宿主请优先用带 chrome 的 [`@jsonforms-studio/vue-nuxt`](../vue-nuxt)；本包适合自建面板或二次皮肤。

## 安装

```bash
pnpm add @jsonforms-studio/vue vue
# 通常再装 chrome：
pnpm add @jsonforms-studio/vue-nuxt @nuxt/ui
```

## 最短用法

```vue
<script setup lang="ts">
import { ref } from "vue"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/vue"

const doc = ref<DesignerDocument>(createEmptyDocument())
</script>

<template>
  <!-- 无皮肤时为占位；用 #palette / #designArea / #inspector 或 vue-nuxt 填满 -->
  <DesignerShell v-model:document="doc" />
</template>
```

`defineRender`、`useDesignerShell`、i18n 等 API 从本包（或 chrome 包）再导出，契约来自 `@jsonforms-studio/core`。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jsonforms-studio/core`](../core) | 文档模型与 `defineRender` |
| [`@jsonforms-studio/vue-nuxt`](../vue-nuxt) | **推荐** Nuxt UI chrome 皮肤 |
| [`@jsonforms-studio/react-shadcn`](../react-shadcn) | React 对照实现 |
| [`@jsonforms-studio/props-schema`](../props-schema) | 控件 options 的 propsSchema 工具 |

> `@jsonforms-studio/vue-shadcn` 为非官方骨架，不作为入门路径。

## 文档

- 快速开始：[getting-started](../../apps/docs/src/content/docs/guides/getting-started.md)
- ADR：[0012 · Vue uiless 与 UI 包](../../docs/adr/0012-vue-uiless-and-ui-packages.md)
- 本地 docs：`pnpm --filter @jsonforms-studio/docs dev` → `http://127.0.0.1:4330`
