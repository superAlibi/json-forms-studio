# ADR-0007：多框架表单预览边界

- Status: **Accepted**（用户确认 designer chrome 与 preview 分离，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

v1 设计器宿主为 Vue 3 + Nuxt UI（ADR-0006），早期 JSON Forms 预览直接挂在 `@jfs/designer-vue` 内，仅使用 `@jsonforms/vue-vanilla`。产品目标要求：**设计器 chrome** 与 **表单实时预览** 解耦——预览需支持 Vue / React / Solid，且每个框架可切换不同的官方（或官方推荐）JSON Forms UI renderer 库。若继续把 React/Solid 依赖静态拉进设计器包，会污染 Nuxt UI 宿主依赖图，并违背 ADR-0001「不把跨框架 UI 泄漏进 core / 单一宿主」的精神。

官方 JSON Forms 当前提供：React（vanilla / material）、Vue（vanilla / vuetify）、Angular。**没有**官方 Solid binding / renderer set；Solid 预览需在工作室侧基于 `@jsonforms/core` 做薄绑定 + vanilla HTML renderer。

## Decision

1. **Designer chrome 与 Preview runtime 分离**  
   - Chrome（Tabs、调色板、canvas、Inspector、Preview **抽屉壳**、框架/UI 选择器）留在 `@jfs/designer-vue`，继续 Nuxt UI。  
   - 表单控件渲染 **不** 使用 Nuxt UI；一律走 JSON Forms renderer set。

2. **Preview 包边界（npm scope `@jfs`）**

   | 包 | 职责 |
   | --- | --- |
   | `@jfs/preview-registry` | 框架无关的 `PreviewTarget { framework, uiLibrary }` 目录与查询助手；**零** Vue/React/Solid/`@jsonforms/*` 依赖 |
   | `@jfs/preview-vue` | Vue 预览 mount：`vanilla`（`@jsonforms/vue-vanilla`）、`vuetify`（`@jsonforms/vue-vuetify`） |
   | `@jfs/preview-react` | React 预览 mount：`vanilla`（`@jsonforms/vanilla-renderers`）、`material`（`@jsonforms/material-renderers`） |
   | `@jfs/preview-solid` | Solid 预览 mount：`vanilla`（工作室：`@jsonforms/core` + 工作室自研 Solid binding / HTML renderers） |

3. **统一 mount 契约**  
   各 preview 包导出命令式 `mount*(el, props) → { update, destroy }`，由设计器 Preview 抽屉按当前 `PreviewTarget` **动态 `import()`** 加载。禁止在 `@jfs/designer-vue` 源码中静态 import React / Solid / Vuetify / MUI，避免进入主编译图。

4. **首批 UI 库**  
   - Vue: `vanilla`, `vuetify`  
   - React: `vanilla`, `material`  
   - Solid: `vanilla`（工作室薄实现；待官方/社区包出现后再替换）

5. **与 `@jfs/core` 的关系**  
   Preview 包可消费序列化后的 schema / uischema / data；**不得**把 React/Solid/Vue 类型泄漏进 `@jfs/core`。Registry 元数据也不进入 core，以免 core 承担 UI 目录职责。

6. **版本策略**  
   首批与现有设计器对齐 `@jsonforms/*@3.6.0`（及对应 UI 库 peer：Vuetify 3、MUI 5/6）。后续可整体升级，不在本 ADR 锁定次要版本以外的细节。

## Consequences

- **正向**：设计师可在同一文档上对比多框架/多 UI 库渲染；宿主包依赖图保持 Nuxt UI-only；包边界可按框架独立演进与 tree-shake。  
- **代价**：Solid 无官方 renderer，工作室需维护薄绑定直至有可替换上游；动态 import 与多 runtime（React root / Solid render / 嵌套 Vue app）增加 Preview 抽屉复杂度。  
- **已知限制**：Vue Vuetify 预览会临时注入全局 Vuetify CSS（mount 时注入、destroy 时移除）；切换到该目标期间设计器 chrome 可能受全局样式影响，离开后恢复。后续可用 iframe / Shadow DOM 进一步隔离。  
- **明确不做**：不做 `@jfs/designer-react` / Solid 设计器宿主；不把 Nuxt UI 当 JSON Forms renderer；不把 React/Solid 静态依赖写进 `@jfs/core` 或 designer 主入口。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 继续把预览写死在 `designer-vue` | 无法干净切换 React/Solid；依赖污染 |
| 单一 `@jfs/preview` 大包 | 任一框架变更牵动整包；难做按需加载 |
| iframe 隔离各框架 demo | 状态同步与主题成本高；首版过重 |
| 跳过 Solid 直至官方支持 | 与已确认偏好冲突；薄 `@jsonforms/core` 绑定可接受 |

## Changelog

- 2026-12-10：Accepted；锁定 chrome/preview 分离、`@jfs/preview-*` + registry、首批 UI 库与 Solid 工作室薄实现策略。
