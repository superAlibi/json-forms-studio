# ADR-0014：defineRender 嵌套面板槽位

- Status: **Accepted**
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer
- Relates to: [ADR-0008](./0008-define-render-slots.md)、[ADR-0013](./0013-define-render-selection-context.md)

## Context

用户要求对齐 json-schema-editor 的**嵌套槽**模型：

1. 左栏 `palette` 可整栏替换；**默认**调色板下还有 `container` / `property` 子槽。  
2. 右栏 `inspector` 可整栏替换；**默认**检查器下还有 `general`（基础设置）/ `options` / `rule` 子槽。  
3. 宿主覆盖**父面板**后，该父下的子槽**失效**（不再组合）。  
4. 检查器子槽继续遵守 ADR-0013：tester + props 携带 `uiSchema` + resolved `jsonSchema`。

此前仅有整栏三槽 + 部分 `options`/`rule`，缺少正式父子层次与左栏子槽。

## Decision

### 槽位命名（扁平、稳定）

| 槽 | 角色 |
| --- | --- |
| `palette` | 左栏父面板 |
| `container` | 默认 palette 内：容器条 |
| `property` | 默认 palette 内：schema 属性树 |
| `designArea` | 中栏父面板；**当前无子槽**（`PANEL_SLOT_CHILDREN.designArea = []`） |
| `inspector` | 右栏父面板 |
| `general` | 默认 inspector 内：基础/basic 组 |
| `options` | 默认 inspector 内：Advanced options（可带 `propsSchema` → `uiSchema.options`） |
| `rule` | 默认 inspector 内：Side-effect conditions |

> **现状（对照代码）：** `designArea` 尚未拆成 header / canvas 等子槽。覆盖 `designArea` 只替换默认画布挂载点；步骤 Tabs 与（Nuxt 皮肤下）步骤标题行仍由壳层渲染，不在本 ADR 子槽模型内。不在文档中承诺未实现的子槽。

不用点号路径（如 `palette.container`）；父子关系由 `PANEL_SLOT_CHILDREN` / `PANEL_SLOT_PARENT` 表达。

```mermaid
flowchart TB
  subgraph panes["顶层面板槽"]
    direction LR
    P["palette"]
    D["designArea"]
    I["inspector"]
  end

  P --> C["container"]
  P --> Prop["property"]
  I --> G["general"]
  I --> O["options"]
  I --> R["rule"]
```

覆盖父槽（`palette` / `inspector`）时，对应子边不参与组合。

### API（`@jsonforms-studio/core`）

- `dispatchChildRenderer(entries, childSlot, ctx, { parentIsDefault })` — 仅当父为默认时分发  
- `resolvePanelSlotRenderers(entries, "palette"|"inspector", ctx)` — 一次解析父 + 子  
- 选择作用域子槽 props：`SelectionScopedSlotProps`（含 `uiSchema` / `jsonSchema`）  
- 左栏子槽 props：`ContainerSlotProps` / `PropertySlotProps`

### 宿主消费

- `@jsonforms-studio/vue` / `@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/react-shadcn`：仅在默认父面板上挂载子 renderer。  
- 整栏 `palette` / `inspector` 命中自定义 renderer 时，子槽不传入默认实现。

## Consequences

- 宿主可只换属性树或只换 options，而无需 fork 整栏。  
- 整栏自定义仍简单：`isSlot("inspector")` 高 rank → 子槽全部停用。  
- Spec：`docs/spec/define-render-nested-slots.md`。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 点号槽名 `palette.container` | 否 — 与现有 `isSlot("…")` 扁平风格不一致 |
| 子槽在父覆盖后仍全局 dispatch | 否 — 违反「父覆盖则子失效」 |
| 仅文档约定、无 core 层次表 | 否 — 易漂移；层次必须在 core 可测 |

## Changelog

- 2026-12-10：Accepted；落地 hierarchy API 与 Vue/React 默认面板接线。
- 2026-12-10：补充 mermaid UI 插槽层级图。
- 2026-12-14：对照实现写明 `designArea` 无子槽；`options` 与 propsSchema 的关系指向 ADR-0013/0016。
