# ADR-0007：多框架表单预览边界

- Status: **Accepted**（用户确认 designer chrome 与 preview 分离，2026-12-10；同日补充 **apps 组合层**）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

v1 设计器宿主为 Vue 3 + Nuxt UI（ADR-0006），早期 JSON Forms 预览直接挂在 `@jfs/designer-vue` 内。产品目标要求：**设计器 chrome** 与 **表单实时预览** 解耦——预览需支持 Vue / React / Solid，且每个框架可切换不同的 JSON Forms UI renderer 库。

仅把 preview 拆成 `@jfs/preview-*` 仍不够：若框架/UI 选择与动态加载留在 `@jfs/designer-vue`，设计器包仍会依赖 React/Solid 运行时，**包边界被污染**。用户明确要求：**开 `apps/`（playground）或 Astro 类预览组合层**，不要把多框架预览耦合进库包内部。

官方 JSON Forms 提供 React / Vue / Angular renderer；**没有**官方 Solid binding。Solid 预览由工作室基于 `@jsonforms/core` 做薄绑定。

## Decision

1. **三层边界**

   | 层 | 位置 | 职责 |
   | --- | --- | --- |
   | Core | `@jfs/core` | 文档模型与序列化（框架无关） |
   | Designer chrome | `@jfs/designer-vue` | **组件库**（导出 `DesignerShell` 等，无 App 入口）；Tabs、调色板、canvas、Inspector、Preview **抽屉壳**；Form preview 通过 **slot** 外置 |
   | Preview libraries | `@jfs/preview-registry` + `@jfs/preview-{vue,react,solid}` | mount 契约与各框架 renderer |
   | Composition app | **`apps/playground`**（`@jfs/playground`） | 组合 chrome + 框架/UI 选择器 + 动态加载 preview mounts |

2. **禁止把多框架预览耦合进库包**  
   - `@jfs/designer-vue` **不得**依赖 `@jfs/preview-react` / `@jfs/preview-solid` / `@jfs/preview-vue`（及 React/Solid/Vuetify/MUI）。  
   - 框架 × UI 库选择器与 `loadPreviewMount` 只存在于 **`apps/playground`**。  
   - 设计器仅提供 `#form-preview` slot（传入 `doc` / `panel`）。

3. **Preview 包职责**

   | 包 | 职责 |
   | --- | --- |
   | `@jfs/preview-registry` | `PreviewTarget { framework, uiLibrary }`；零框架依赖 |
   | `@jfs/preview-vue` | `vanilla` / `vuetify` mounts |
   | `@jfs/preview-react` | `vanilla` / `material` mounts |
   | `@jfs/preview-solid` | studio `vanilla`（`@jsonforms/core` + 薄 Solid binding） |

4. **统一 mount 契约**  
   `mount*(el, props) → { update, destroy }`；由 playground **动态 `import()`**。

5. **首批 UI 库**  
   Vue: `vanilla`, `vuetify` · React: `vanilla`, `material` · Solid: `vanilla`

6. **`apps/playground` 形态**  
   默认 **Vite + Vue SPA**（与 ADR-0006 栈一致）。Astro 多岛可作为后续可选组合壳，不阻塞本决策。  
   仓库根 `pnpm dev` → playground。

7. **与 `@jfs/core`**  
   Preview / playground 可消费 schema/uischema/data；不得把框架类型泄漏进 core。

## Consequences

- **正向**：库包可独立发布/复用；多框架演示集中在 app；designer 依赖图保持 Nuxt UI-only。  
- **代价**：本地需先 `build:previews` 再开 playground；Solid 仍为工作室薄实现。  
- **已知限制**：Vuetify 目标会临时注入全局 CSS（mount/destroy 成对）；后续可用 iframe / Shadow DOM。  
- **明确不做**：不做多框架**设计器**宿主；不把 Nuxt UI 当 JSON Forms renderer；不在 `@jfs/designer-vue` 内动态加载 React/Solid。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 预览逻辑留在 `designer-vue`（仅拆 preview 包） | 仍耦合；用户否决 |
| 强制 Astro 首版 | Vite SPA 已够；Astro 可后补 |
| iframe 隔离各框架 | 状态同步成本高；首版过重 |
| 跳过 Solid | 与偏好冲突 |

## Changelog

- 2026-12-10：Accepted；chrome/preview 分离、`@jfs/preview-*`、首批 UI 库。
- 2026-12-10：补充 **`apps/playground` 组合层**；designer 仅 slot，禁止库包耦合多框架预览。
- 2026-12-10：明确 `@jfs/designer-vue` 为组件库（移除 App.vue / Vite app 入口）；唯一可运行 SPA 为 `apps/playground`。
