# Spec：defineRender 嵌套面板槽位

> 状态：**Accepted**（2026-12-10）  
> 相关：[ADR-0014](../adr/0014-nested-panel-slots.md)、[ADR-0013](../adr/0013-define-render-selection-context.md)、[define-render-selection-context.md](./define-render-selection-context.md)

## 1. 层次

```
palette
├── container   (default palette only)
└── property    (default palette only)

designArea      (no children)

inspector
├── general     (basic settings; default inspector only)
├── options     (default inspector only)
└── rule        (default inspector only)
```

**规则：** 宿主以更高 rank 命中父槽（`palette` / `inspector`）时，该父下所有子槽**不组合**（`dispatchChildRenderer` / `resolvePanelSlotRenderers` 返回 `undefined`）。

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
  renderer: FileRefOptions,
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
