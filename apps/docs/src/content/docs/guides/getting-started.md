---
title: 快速开始
description: 产品边界、指南与自定义渲染阅读路径，以及文档与演示的关系。
---

## 产品边界

**JSON Forms Studio 包只编辑 ui-schema**（绑定到既有 json-schema）。它们**不**提供以下产品能力：

- 设计器皮肤内的 JSON Forms 表单预览 / 运行时渲染器
- 经设计器 options 配置函数 / 内存绑定的控件 props

**立项范围：** 仅可序列化的 `propsSchema` → `uiSchema.options`（ADR-0016）。

演示仍可**展示** JSON Forms 消费方预览。相关说明在文档站与 **playground** — 不进共享 Starlight chrome。

本地安装 / `pnpm` 脚本见**仓库根 README**，不在本站正文。

## 阅读路径

**指南（从最简单案例起）**

1. [最简单示例](/guides/minimal-example/) — 默认壳，几乎不自定义  
2. 本页（快速开始）— 边界与包地图  

**自定义渲染（深度定制）**

1. [左边面板（palette）](/guides/palette-slots/) — 子槽 → 整面板  
2. [中间面板（designArea）](/guides/design-area-slots/) — 当前无子槽 → 整面板  
3. [右边面板（inspector）](/guides/inspector-slots/) — `general` / `options` / `rule` → 整面板；options + propsSchema  

## Monorepo 布局

| 路径 | 包 | 角色 |
| --- | --- | --- |
| `packages/props-schema` | `@jfs/props-schema` | **主产品**：propsToSchema Vite 工具 |
| `packages/core` | `@jfs/core` | 文档模型 + `defineRender` |
| `packages/vue` | `@jfs/vue` | Headless Vue 设计器 |
| `packages/vue-nuxt` | `@jfs/vue-nuxt` | Vue + Nuxt UI 设计器皮肤 |
| `packages/vue-shadcn` | `@jfs/vue-shadcn` | Vue shadcn 设计器皮肤骨架 |
| `packages/react-shadcn` | `@jfs/react-shadcn` | React 设计器 chrome |
| `packages/jsonforms-nuxt` | `@jfs/jsonforms-nuxt` | 可选 JSON Forms UI 库 |
| `apps/docs` | `@jfs/docs` | Astro Starlight 文档 + 演示 |
| `apps/playground` | `@jfs/playground` | 设计器 + JSON Forms 消费方宿主 |

## 文档 vs 演示

- **指南 / 参考**使用普通 Starlight 文档 chrome（侧栏 + TOC）。
- **设计器演示**使用 `/demos/*` 下的独立全屏 app layout（无 Starlight 侧栏）。
- **预览**嵌在各框架 island 或 playground 内 — 不在外层文档页头。

## 语言（i18n）

在 `DesignerShell` 上传入 `locale` 与可选 `messages`。内置：`en`、`zh`。指南：[设计器 i18n](/guides/i18n/)。
