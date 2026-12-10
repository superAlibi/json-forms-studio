# ADR-0012：Vue uiless 核心与独立 UI 包

- Status: **Accepted**（骨架落地 PR；不合并待审）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

`@jfs/designer-vue` 同时承担了 **Vue 设计器行为（状态 / 槽位 / DnD / i18n）** 与 **Nuxt UI chrome**。这会：

1. 把 `@nuxt/ui` 绑进所有 Vue 宿主路径，阻塞 shadcn-vue 等换皮；
2. 与「包只编辑 ui-schema；JSON Forms 运行时 UI 另属消费方」的边界纠缠；
3. 使日后多皮肤 / 多 JSON Forms renderer 适配难以按 npm 包独立版本化。

用户明确要求：抽出 **headless** Vue 核心（不绑定具体 UI），并以独立 npm 包提供 Nuxt UI、shadcn-vue，以及 JSON Forms 官方支持的 UI renderer 适配。

## Decision

### 1. Headless Vue 核心：`@jfs/vue`

| 项 | 约定 |
| --- | --- |
| 目录 | `packages/vue` |
| 发布名 | **`@jfs/vue`** |
| 职责 | 设计器 **行为 / 插槽契约消费 / 状态 / DnD / i18n provide**；无 Nuxt UI / shadcn / Vuetify 等 UI 库依赖 |
| 导出 | `useDesignerShell`、`DesignerShell`（uiless 槽位壳）、`dnd` helpers、`provideTranslation` / `useTranslation`、toast 注入契约；再导出 `@jfs/core` 的 `defineRender` 等 |
| 禁止 | 依赖 `@nuxt/ui`、shadcn-vue、JSON Forms renderer 包 |

Headless `DesignerShell` 以 **具名插槽 / 默认无样式控件** 组织三栏与步骤条；皮肤包可替换默认 pane，或整壳换皮。

### 2. 设计器 chrome 皮肤包

| 包名 | 目录 | 职责 |
| --- | --- | --- |
| **`@jfs/vue-nuxt-ui`** | `packages/vue-nuxt-ui` | Nuxt UI 实现的默认调色板 / 画布 / 检查器 / Steps chrome；peer：`vue`、`@nuxt/ui`；依赖 `@jfs/vue` |
| **`@jfs/vue-shadcn`** | `packages/vue-shadcn` | shadcn-vue 皮肤（本阶段 **骨架**：导出占位与接线说明，后续填组件） |

**Tailwind + `cn`（所有 chrome 皮肤包强制）：**

1. Chrome 皮肤包以 **Tailwind CSS** 为样式目标（Nuxt UI 与 shadcn-vue 均建立在 Tailwind 之上；宿主需按各 UI 库官方指南接入 Tailwind）。
2. 每个皮肤包 **必须导出** shadcn 风格的类名合并助手：
   - `cn(...inputs)` = `twMerge(clsx(inputs))`（`clsx` + `tailwind-merge`）
   - 用于条件 class、变体覆盖与皮肤内部组件组合；宿主也可直接从皮肤包 import `cn`。
3. **`@jfs/vue`（headless）不依赖 Tailwind**，不导出 `cn`——避免把样式工具链绑进无 UI 核心。
4. 两皮肤包各自实现/依赖同一约定的 `cn`（可复制同一小实现）；不另起 `@jfs/preview-*` 式聚合包。

v1 推荐宿主路径：`@jfs/vue` + `@jfs/vue-nuxt-ui`（与 ADR-0006「chrome 优先 Nuxt UI」一致）。

### 3. 兼容层：`@jfs/designer-vue`

- **薄封装**：依赖并 **再导出** `@jfs/vue-nuxt-ui`（及必要的 `@jfs/vue` / `@jfs/core` 符号），保持既有 import 路径可用。
- 新代码优先直接依赖 `@jfs/vue` + 所选皮肤包。
- 不在 `@jfs/designer-vue` 内再堆 Nuxt UI 实现源码（实现迁到 `vue-nuxt-ui`）。

### 4. JSON Forms UI 适配包（独立 npm，不进核心）

**不**绑进 `@jfs/core` / `@jfs/vue`。按官方/社区支持的 renderer 栈拆包，供 playground / demos / 宿主作 **运行时表单渲染** 适配（仍非设计器预览内置）：

| 包名 | 目录 | 目标栈 |
| --- | --- | --- |
| `@jfs/jsonforms-vue-vanilla` | `packages/jsonforms-vue-vanilla` | `@jsonforms/vue` + `@jsonforms/vue-vanilla` |
| `@jfs/jsonforms-vue-vuetify` | `packages/jsonforms-vue-vuetify` | `@jsonforms/vue` + `@jsonforms/vue-vuetify` |
| `@jfs/jsonforms-react-vanilla` | `packages/jsonforms-react-vanilla` | `@jsonforms/react` + `@jsonforms/vanilla-renderers` |
| `@jfs/jsonforms-react-material` | `packages/jsonforms-react-material` | `@jsonforms/react` + `@jsonforms/material-renderers` |

本阶段以 **可安装的包骨架 + 稳定导出面（renderers 再导出 / mount 或 Form 组件占位）** 落地；`apps/docs` 可渐进改依赖，不要求本 PR 迁完所有 preview 岛。

> 与 ADR-0007 的关系：仍 **不**在 `@jfs/designer-*` / `@jfs/vue` 内置表单预览；**不**恢复笼统的 `@jfs/preview-*`。本 ADR **新增**的是可选用的 **`@jfs/jsonforms-*` 适配包**，由 demos/宿主显式依赖。ADR-0007 的「设计器无预览」不变；「预览仅 demos 本地模块」修订为：**demos 可消费 `@jfs/jsonforms-*`，也可保留本地岛**。

### 5. 包图（目标）

```
@jfs/core          — 框架无关模型 + defineRender
       ↑
@jfs/vue           — Vue headless（uiless）设计器核心
       ↑
@jfs/vue-nuxt-ui / @jfs/vue-shadcn   — chrome 皮肤
       ↑
@jfs/designer-vue  — 兼容再导出（→ vue-nuxt-ui）

@jfs/jsonforms-*   — 运行时 UI 适配（与设计器核心正交）
apps/docs          — Starlight + demos（消费设计器 + 可选 jsonforms 包）
```

## Consequences

- **正向**：换皮与 JSON Forms renderer 矩阵可按包发布；`@jfs/vue` 可在无 Nuxt UI 的宿主中使用；命名与用户偏好对齐（`@jfs/vue`、`@jfs/vue-nuxt-ui`、`@jfs/vue-shadcn`）。
- **代价**：包数量增加；需维护 `designer-vue` 兼容层直至文档/demos 切到新名；shadcn 与部分 jsonforms 包初期为骨架。
- **明确不做**：不把 UI 库类型泄漏进 `@jfs/core`；不把 JSON Forms renderer 打进 `@jfs/vue`；不把 Tailwind / `cn` 绑进 `@jfs/vue`；不合并本骨架 PR（除非用户明确要求）。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅在 `designer-vue` 内用条件编译换皮 | 否 — 无法独立 npm 版本化与 peer 依赖 |
| 命名 `@jfs/designer-vue-core` | 否 — 用户偏好 `@jfs/vue`（headless） |
| 继续禁止一切 `@jfs/*` 预览相关包 | 部分否 — 允许正交的 `@jfs/jsonforms-*` 适配，禁止 `@jfs/preview-*` 与设计器内置预览 |
| 单一 `@jfs/jsonforms-ui` 聚合包 | 否 — 按官方 UI 栈拆分，避免强制无关 peer |

## Changelog

- 2026-12-10：Accepted；落地 `@jfs/vue` / `@jfs/vue-nuxt-ui` / `@jfs/vue-shadcn` / `@jfs/jsonforms-*` 骨架与 `designer-vue` 兼容再导出。
- 2026-12-10：Chrome 皮肤包约定 Tailwind CSS，并导出 `cn`（clsx + tailwind-merge）。
