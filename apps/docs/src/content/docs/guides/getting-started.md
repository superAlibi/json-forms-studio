---
title: 快速开始
description: 按 UI 框架选择最小设计器包并挂上 DesignerShell。
---

按你的宿主 UI 选一条路径安装**最小可启动集**，再挂 `DesignerShell`。完整可复制示例见 [最简单示例](/guides/minimal-example/)。

## 先弄清边界

- 本包**只编辑** JSON Forms 的 **ui-schema**，且依赖你已有的 **json-schema**。
- 设计器**不含表单预览**。预览请自行安装并接入 [JSON Forms](https://jsonforms.io/)，消费本包产出的 ui-schema。
- json-schema 可用 [json-schema-editor](https://github.com/superAlibi/json-schema-editor) 编辑，再交给本设计器，形成闭环。

`@jsonforms-studio/core` 是文档模型与 `defineRender` 契约；一般**不必单独安装**——Vue 皮肤依赖 `@jsonforms-studio/vue` → `@jsonforms-studio/core`，React 皮肤直接依赖 `@jsonforms-studio/core`。需要直接调模型 API（如 `createEmptyDocument`）时，再显式依赖 `@jsonforms-studio/core`。

## 选框架

### Vue + Nuxt UI（推荐）

最小集：`@jsonforms-studio/vue-nuxt`（会带上 `@jsonforms-studio/vue`、`@jsonforms-studio/core`）+ peer：`vue`、`@nuxt/ui`（及宿主已接好的 Tailwind / Nuxt UI）。

```bash
pnpm add @jsonforms-studio/vue-nuxt @jsonforms-studio/core vue @nuxt/ui
```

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

演示：[Vue · 最简](/demos/vue-designer/) · 文：[最简单示例](/guides/minimal-example/)

### Vue + shadcn

最小集：`@jsonforms-studio/vue-shadcn`（依赖 `@jsonforms-studio/vue`、`@jsonforms-studio/core`）+ peer：`vue`；皮肤约定 Tailwind，并导出 `cn`。

```bash
pnpm add @jsonforms-studio/vue-shadcn @jsonforms-studio/core vue
```

```vue
<script setup lang="ts">
import { ref } from "vue"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/vue-shadcn"

const doc = ref<DesignerDocument>(createEmptyDocument())
</script>

<template>
  <DesignerShell v-model:document="doc" />
</template>
```

> **现状：** `@jsonforms-studio/vue-shadcn` 仍是骨架；完整默认 chrome 请优先用 `@jsonforms-studio/vue-nuxt`，或基于 `@jsonforms-studio/vue` headless 自接面板。

### React + shadcn 风格 chrome

最小集：`@jsonforms-studio/react-shadcn`（依赖 `@jsonforms-studio/core`）+ peer：`react`、`react-dom`；记得引入样式。

```bash
pnpm add @jsonforms-studio/react-shadcn @jsonforms-studio/core react react-dom
```

```tsx
import { useState } from "react"
import { createEmptyDocument, type DesignerDocument } from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/react-shadcn"
import "@jsonforms-studio/react-shadcn/styles.css"

export function App() {
  const [doc, setDoc] = useState<DesignerDocument>(createEmptyDocument())
  return (
    <DesignerShell document={doc} onDocumentChange={setDoc} />
  )
}
```

演示：[React · 最简](/demos/react-designer/) · 文：[最简单示例](/guides/minimal-example/)

## 下一步

- 定制三栏 chrome → 侧栏 **自定义渲染**（[左边](/guides/palette-slots/) / [中间](/guides/design-area-slots/) / [右边](/guides/inspector-slots/)）
- 宿主语言 → [设计器 i18n](/guides/i18n/)

## 可选（不在最小启动路径）

以下**不是**跑起设计器的必需项：

- `@jsonforms-studio/props-schema` — 控件库 `propsToSchema` 构建工具（见 [propsSchema Vite 插件](/guides/props-schema-vite-plugin/)）
- `@jsonforms-studio/jsonforms-nuxt` — 可选 JSON Forms Nuxt UI companion
- `apps/playground` — 仓内消费方演示（见仓库根 README）
