---
title: 包一览
description: npm scope @jsonforms-studio 包地图。
---

| 包 | 路径 | 说明 |
| --- | --- | --- |
| `@jsonforms-studio/props-schema` | `packages/props-schema` | **主产品**：Vite 插件扫描库目录中的 `propsToSchema`；`/options` 助手 |
| `@jsonforms-studio/core` | `packages/core` | 模型 + `defineRender`（仅 ui-schema） |
| `@jsonforms-studio/vue` | `packages/vue` | **Headless** Vue 设计器（无 UI 库） |
| `@jsonforms-studio/vue-nuxt` | `packages/vue-nuxt` | Nuxt UI 设计器 chrome 皮肤 — Tailwind + `cn` |
| `@jsonforms-studio/vue-shadcn` | `packages/vue-shadcn` | shadcn-vue 设计器 chrome 骨架 |
| `@jsonforms-studio/react-shadcn` | `packages/react-shadcn` | React 设计器 chrome |
| `@jsonforms-studio/jsonforms-nuxt` | `packages/jsonforms-nuxt` | JSON Forms **UI 组件库**（控件目录 + tester）。非设计器包。 |
| `@jsonforms-studio/docs` | `apps/docs` | Starlight 文档 |
| `@jsonforms-studio/playground` | `apps/playground` | 演示宿主（`http://127.0.0.1:4340`） |

### 分层

- **设计器：** `vue`（headless）→ `vue-nuxt` / `vue-shadcn`（皮肤）；React → `react-shadcn`。
- **填表 UI：** `jsonforms-nuxt`（可选 companion 库）。
- **工具：** `props-schema`。

已删除：`@jsonforms-studio/designer-nuxt-ui`（兼容再导出）、`@jsonforms-studio/control-file-ref-nuxt-ui`。Vue + Nuxt UI 设计器 chrome 请直接用 `@jsonforms-studio/vue-nuxt`。

见 [ADR-0016](https://github.com/matrix2026/json-forms-studio/blob/main/docs/adr/0016-control-props-schema-adapter-split.md) 与 [propsSchema Vite 插件](/guides/props-schema-vite-plugin/)。
