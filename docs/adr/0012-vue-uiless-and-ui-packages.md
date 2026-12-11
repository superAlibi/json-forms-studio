# ADR-0012：Vue uiless 核心与独立 UI 包

- Status: **Accepted**（骨架落地 PR；不合并待审）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

`@jfs/designer-nuxt-ui` 同时承担了 **Vue 设计器行为（状态 / 槽位 / DnD / i18n）** 与 **Nuxt UI chrome**。这会：

1. 把 `@nuxt/ui` 绑进所有 Vue 宿主路径，阻塞 shadcn-vue 等换皮；
2. 模糊「产品只编辑 **ui-schema**」与「JSON Forms 运行时渲染」的边界。

用户要求：抽出 **headless** Vue 核心（不绑定具体 UI），并以独立 npm 包提供 Nuxt UI、shadcn-vue 等 **设计器 chrome 皮肤**。  
**明确否决**：本产品包装 **不** 涵盖 JSON Forms 运行时 / renderer 适配包；demos 仅可作教程展示。

## Decision

### 1. Headless Vue 核心：`@jfs/vue`

| 项 | 约定 |
| --- | --- |
| 目录 | `packages/vue` |
| 发布名 | **`@jfs/vue`** |
| 职责 | 设计器 **行为 / 插槽契约消费 / 状态 / DnD / i18n provide**；无 Nuxt UI / shadcn / Vuetify 等 UI 库依赖 |
| 导出 | `useDesignerShell`、`DesignerShell`（uiless 槽位壳）、`dnd` helpers、`provideTranslation` / `useTranslation`、toast 注入契约；再导出 `@jfs/core` 的 `defineRender` 等 |
| 禁止 | 依赖 `@nuxt/ui`、shadcn-vue、**任何 `@jsonforms/*` renderer / binding 包** |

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

### 3. 兼容层：`@jfs/designer-nuxt-ui`

- **薄封装**：依赖并 **再导出** `@jfs/vue-nuxt-ui`（及必要的 `@jfs/vue` / `@jfs/core` 符号）。包名 `@jfs/designer-nuxt-ui` 标明所用 UI 库为 Nuxt UI。
- 新代码优先直接依赖 `@jfs/vue` + 所选皮肤包。
- 不在 `@jfs/designer-nuxt-ui` 内再堆 Nuxt UI 实现源码（实现迁到 `vue-nuxt-ui`）。

### 4. 不发布 JSON Forms 适配包（产品边界）

本仓库产品是 **ui-schema 设计器**，**不**把 JSON Forms 运行时纳入 `@jfs` 产品包装：

- **不**创建 / 发布 `@jfs/jsonforms-*`、`@jfs/preview-*` 或同类 runtime 适配包。
- **不**在 `@jfs/core`、`@jfs/vue`、chrome 皮肤中依赖 `@jsonforms/*`。
- `apps/docs` 可在 **教程 / demo 岛** 中本地挂载 JSON Forms，作为消费方示例；那是文档应用私有依赖，**不是**产品 npm 面。

与 ADR-0007 一致并加强：设计器无预览；JSON Forms 仅 demos/tutorials。

### 5. 包图（目标）

```
@jfs/core          — 框架无关模型 + defineRender（ui-schema only）
       ↑
@jfs/vue           — Vue headless（uiless）设计器核心
       ↑
@jfs/vue-nuxt-ui / @jfs/vue-shadcn   — chrome 皮肤（Tailwind + cn）
       ↑
@jfs/designer-nuxt-ui  — 兼容再导出（→ vue-nuxt-ui）

apps/docs          — Starlight + demos（可本地演示 JSON Forms；不发包）
```

## Consequences

- **正向**：换皮可按包发布；`@jfs/vue` 可在无 Nuxt UI 的宿主中使用；产品面保持 **ui-schema only**，不背负 JSON Forms renderer 矩阵。
- **代价**：包数量增加；需维护 `designer-vue` 兼容层直至文档/demos 切到新名；shadcn 初期为骨架。
- **明确不做**：不把 UI 库类型泄漏进 `@jfs/core`；不把 JSON Forms / Tailwind / `cn` 绑进 `@jfs/vue`；**不**发布 `@jfs/jsonforms-*`；不合并本骨架 PR（除非用户明确要求）。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅在 `designer-vue` 内用条件编译换皮 | 否 — 无法独立 npm 版本化与 peer 依赖 |
| 命名 `@jfs/designer-nuxt-ui-core` | 否 — 用户偏好 `@jfs/vue`（headless） |
| 发布 `@jfs/jsonforms-*` 运行时适配包 | **否决** — 产品不涵盖 JSON Forms；demos/tutorials 本地即可 |
| `@jfs/preview-*` | **否决**（ADR-0007） |

## Changelog

- 2026-12-10：Accepted；落地 `@jfs/vue` / `@jfs/vue-nuxt-ui` / `@jfs/vue-shadcn` 与 `designer-vue` 兼容再导出。
- 2026-12-10：Chrome 皮肤包约定 Tailwind CSS，并导出 `cn`（clsx + tailwind-merge）。
- 2026-12-10：用户确认 **不** 把 JSON Forms 纳入产品包装；撤回 `@jfs/jsonforms-*`；demos 仅教程展示。
