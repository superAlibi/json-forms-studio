# ADR-0012：Vue uiless 核心与独立 UI 包

- Status: **Accepted**（骨架落地 PR；不合并待审）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

`@jsonforms-studio/vue-nuxt` 同时承担了 **Vue 设计器行为（状态 / 槽位 / DnD / i18n）** 与 **Nuxt UI chrome**。这会：

1. 把 `@nuxt/ui` 绑进所有 Vue 宿主路径，阻塞 shadcn-vue 等换皮；
2. 模糊「产品只编辑 **ui-schema**」与「JSON Forms 运行时渲染」的边界。

用户要求：抽出 **headless** Vue 核心（不绑定具体 UI），并以独立 npm 包提供 Nuxt UI、shadcn-vue 等 **设计器 chrome 皮肤**。  
**明确否决**：本产品包装 **不** 涵盖 JSON Forms 运行时 / renderer 适配包；demos 仅可作教程展示。

## Decision

### 1. Headless Vue 核心：`@jsonforms-studio/vue`

| 项 | 约定 |
| --- | --- |
| 目录 | `packages/vue` |
| 发布名 | **`@jsonforms-studio/vue`** |
| 职责 | 设计器 **行为 / 插槽契约消费 / 状态 / DnD / i18n provide**；无 Nuxt UI / shadcn / Vuetify 等 UI 库依赖 |
| 导出 | `useDesignerShell`、`DesignerShell`（uiless 槽位壳）、`dnd` helpers、`provideTranslation` / `useTranslation`、toast 注入契约；再导出 `@jsonforms-studio/core` 的 `defineRender` 等 |
| 禁止 | 依赖 `@nuxt/ui`、shadcn-vue、**任何 `@jsonforms/*` renderer / binding 包** |

Headless `DesignerShell` 以 **具名插槽 / 默认无样式控件** 组织三栏与步骤条；皮肤包可替换默认 pane，或整壳换皮。

### 2. 设计器 chrome 皮肤包

| 包名 | 目录 | 职责 |
| --- | --- | --- |
| **`@jsonforms-studio/vue-nuxt`** | `packages/vue-nuxt` | Nuxt UI 实现的默认调色板 / 画布 / 检查器 / Steps chrome；peer：`vue`、`@nuxt/ui`；依赖 `@jsonforms-studio/vue` |
| **`@jsonforms-studio/vue-shadcn`** | `packages/vue-shadcn` | shadcn-vue 皮肤（本阶段 **骨架**：导出占位与接线说明，后续填组件） |

**Tailwind + `cn`（所有 chrome 皮肤包强制）：**

1. Chrome 皮肤包以 **Tailwind CSS** 为样式目标（Nuxt UI 与 shadcn-vue 均建立在 Tailwind 之上；宿主需按各 UI 库官方指南接入 Tailwind）。
2. 每个皮肤包 **必须导出** shadcn 风格的类名合并助手：
   - `cn(...inputs)` = `twMerge(clsx(inputs))`（`clsx` + `tailwind-merge`）
   - 用于条件 class、变体覆盖与皮肤内部组件组合；宿主也可直接从皮肤包 import `cn`。
3. **`@jsonforms-studio/vue`（headless）不依赖 Tailwind**，不导出 `cn`——避免把样式工具链绑进无 UI 核心。
4. 两皮肤包各自实现/依赖同一约定的 `cn`（可复制同一小实现）；不另起 `@jsonforms-studio/preview-*` 式聚合包。

v1 推荐宿主路径：`@jsonforms-studio/vue` + `@jsonforms-studio/vue-nuxt`（与 ADR-0006「chrome 优先 Nuxt UI」一致）。

### 3. 无独立 compat 再导出包

宿主直接依赖 `@jsonforms-studio/vue` + `@jsonforms-studio/vue-nuxt`（或 `@jsonforms-studio/vue-shadcn`）。历史上的 `@jsonforms-studio/designer-nuxt-ui` 兼容再导出 **已删除**（2026-12-14）。

### 4. JSON Forms 适配包边界

> 注：后继 ADR-0016 允许可选 companion `@jsonforms-studio/jsonforms-nuxt`；设计器产品面仍不内置表单预览。

本仓库设计器产品是 **ui-schema 设计器**：

本仓库产品是 **ui-schema 设计器**，**不**把 JSON Forms 运行时纳入 `@jsonforms-studio` 产品包装：

- **不**创建 / 发布 `@jsonforms-studio/jsonforms-*`、`@jsonforms-studio/preview-*` 或同类 runtime 适配包。
- **不**在 `@jsonforms-studio/core`、`@jsonforms-studio/vue`、chrome 皮肤中依赖 `@jsonforms/*`。
- `apps/docs` 可在 **教程 / demo 岛** 中本地挂载 JSON Forms，作为消费方示例；那是文档应用私有依赖，**不是**产品 npm 面。

与 ADR-0007 一致并加强：设计器无预览；JSON Forms 仅 demos/tutorials。

### 5. 包图（目标）

```
@jsonforms-studio/core          — 框架无关模型 + defineRender（ui-schema only）
       ↑
@jsonforms-studio/vue           — Vue headless（uiless）设计器核心
       ↑
@jsonforms-studio/vue-nuxt / @jsonforms-studio/vue-shadcn   — chrome 皮肤（Tailwind + cn）
@jsonforms-studio/react-shadcn                 — React 设计器 chrome

@jsonforms-studio/jsonforms-nuxt               — 可选 JSON Forms UI 组件库（ADR-0016）
@jsonforms-studio/props-schema                 — propsToSchema 构建工具（ADR-0016）

apps/docs          — Starlight + demos
```

## Consequences

- **正向**：换皮可按包发布；`@jsonforms-studio/vue` 可在无 Nuxt UI 的宿主中使用；产品面保持 **ui-schema only**，不背负 JSON Forms renderer 矩阵。
- **代价**：包数量增加；shadcn / react-shadcn 初期可为骨架。
- **明确不做**：不把 UI 库类型泄漏进 `@jsonforms-studio/core`；不把 JSON Forms / Tailwind / `cn` 绑进 `@jsonforms-studio/vue`；不恢复 `designer-nuxt-ui` 兼容层。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅在 `designer-vue` 内用条件编译换皮 | 否 — 无法独立 npm 版本化与 peer 依赖 |
| 命名 `@jsonforms-studio/vue-nuxt-core` | 否 — 用户偏好 `@jsonforms-studio/vue`（headless） |
| 发布 `@jsonforms-studio/jsonforms-*` 运行时适配包 | 设计器产品面否决内置预览；后继 ADR-0016 允许可选 companion `@jsonforms-studio/jsonforms-nuxt` |
| `@jsonforms-studio/preview-*` | **否决**（ADR-0007） |

## Changelog

- 2026-12-10：Accepted；落地 `@jsonforms-studio/vue` / `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/vue-shadcn` 与 `designer-vue` 兼容再导出。
- 2026-12-10：Chrome 皮肤包约定 Tailwind CSS，并导出 `cn`（clsx + tailwind-merge）。
- 2026-12-10：用户确认设计器产品面 **不** 内置 JSON Forms 预览；demos 可教程展示。  
- 2026-12-14：删除 `@jsonforms-studio/designer-nuxt-ui` compat；皮肤包名 `@jsonforms-studio/vue-nuxt`；可选 companion `@jsonforms-studio/jsonforms-nuxt`（ADR-0016）。
