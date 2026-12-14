# Spec：defineRender 嵌套面板槽位

> 状态：**Accepted**（2026-12-10）  
> 相关：[ADR-0014](../adr/0014-nested-panel-slots.md)、[ADR-0013](../adr/0013-define-render-selection-context.md)、[define-render-selection-context.md](./define-render-selection-context.md)

## 1. 层次

### 1.1 UI 插槽层级（默认父面板）

```mermaid
flowchart TB
  subgraph chrome["DesignerShell chrome"]
    direction LR
    palette["palette<br/>左栏父面板"]
    designArea["designArea<br/>中栏（无子槽）"]
    inspector["inspector<br/>右栏父面板"]
  end

  subgraph paletteChildren["仅默认 palette 内组合"]
    direction TB
    container["container<br/>容器条"]
    property["property<br/>schema 属性树"]
  end

  subgraph inspectorChildren["仅默认 inspector 内组合"]
    direction TB
    general["general<br/>基础 / basic 设置"]
    options["options<br/>Advanced options"]
    rule["rule<br/>Side-effect conditions"]
  end

  palette --> container
  palette --> property
  inspector --> general
  inspector --> options
  inspector --> rule
```

### 1.2 父面板整栏覆盖 → 子槽失效

```mermaid
flowchart LR
  host["宿主 defineRender"] -->|"高 rank isSlot(inspector)"| custom["自定义整栏 inspector"]
  custom -.->|"不组合"| general["general"]
  custom -.->|"不组合"| options["options"]
  custom -.->|"不组合"| rule["rule"]

  host2["宿主 defineRender"] -->|"高 rank isSlot(palette)"| customP["自定义整栏 palette"]
  customP -.->|"不组合"| container["container"]
  customP -.->|"不组合"| property["property"]
```

**规则：** 宿主以更高 rank 命中父槽（`palette` / `inspector`）时，该父下所有子槽**不组合**（`dispatchChildRenderer` / `resolvePanelSlotRenderers` 返回 `undefined`）。ASCII 对照：

```
palette
├── container   (default palette only)
└── property    (default palette only)

designArea      (no children today — PANEL_SLOT_CHILDREN.designArea = [])

inspector
├── general     (basic settings; default inspector only)
├── options     (default inspector only; may carry propsSchema → uiSchema.options)
└── rule        (default inspector only)
```

### 1.3 `designArea` 现状

| 项 | 约定 |
| --- | --- |
| 子槽 | **无**（空数组） |
| 整栏覆盖 | `isSlot("designArea")` 替换默认 `PanelCanvas` 挂载点 |
| 不在槽内 | 步骤 Tabs；Nuxt 皮肤下步骤标题 / Panel root 行仍由壳层渲染 |

文档与教程不得描述未实现的 `header` / `canvas` 子槽为已落地 API。

## 2. 分发

```ts
const tree = resolvePanelSlotRenderers(renderers, "inspector", {
  selection,
  uiSchema,
  jsonSchema,
})
// tree.parentIsDefault === false → tree.children.* 全为 undefined
```

选择作用域子槽（`general` / `options` / `rule`）的 tester 与 props 必须含 ADR-0013 的 `uiSchema` + resolved `jsonSchema`。

## 3. 示例

```ts
// Only replace Advanced options when format matches — parent stays default
defineRender({
  name: "file-ref-options",
  tester: rankWith(10, isSlot("options"), uiSchemaIsControl(), schemaFormatIs("file-ref")),
  renderer: /* PropsSchemaOptions bound to control propsSchema */,
})

// Whole right panel — deactivates general/options/rule
defineRender({
  name: "custom-inspector",
  tester: rankWith(5, isSlot("inspector")),
  renderer: CustomInspector,
})
```

## Changelog

- 2026-12-10：Accepted with ADR-0014.
- 2026-12-10：补充 mermaid UI 插槽层级图与父覆盖失效图。
- 2026-12-14：对照代码写明 `designArea` 无子槽；`options` 与 propsSchema / founding scope 交叉引用。
