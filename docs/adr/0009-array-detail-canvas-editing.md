# ADR-0009：Array `options.detail` 画布可编辑

- Status: **Accepted**（v1，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

调色板拖入 **object** 时生成 panel 上的 `Group` + `elements`（ADR-0004），画布把子 Control 展开为可选中、可检查、可重排的节点。

拖入 **array（object items）** 时生成单个 `Control`，item 字段写在 JSON Forms `options.detail`（`VerticalLayout` + **item 相对** scope，如 `#/properties/message`）。早期画布把所有 Control 渲染成叶子，**不展开** `options.detail`，因此 array 内部字段无法在画布上选中/编辑——只能看到整块 array Control。这与 object→Group 的体验不一致，也阻碍检查器编辑 item 标签与顺序。

ADR-0003 的「单层容器」约束针对的是 panel 上的 grouping container（`Group` / Layout），**不是** JSON Forms array item UI schema。

## Decision

1. **画布展开**：带 `options.detail` 的 array Control 在画布上展开其 `detail.elements` 为可点击子节点（「Array item fields」区块），路径为：
   - `root/{i}/detail/{k}`
   - `root/{i}/elements/{j}/detail/{k}`（array 落在一层容器内时）
2. **检查器**：`resolveSelection` / `updateControl` / `removeNode` 通过上述 path 操作 detail 子 Control；选择标签为 `Array item · …`。
3. **重排**：detail 子节点仅可在**同一** array Control 的 detail 内通过插入槽 `DropTarget { location: "detail", controlPath, index? }` 重排；`moveNode` / `canDrop` 执行该约束。
4. **不可跨出 / 拖入**：
   - detail 子节点 **不可** 移到 panel 根或容器（item 相对 scope 在 panel 上非法）。
   - 调色板 / 外部 panel 节点 **不可** 拖入 detail（schema items 行仍为浏览-only；新增字段属 schema 编辑，v1 非目标）。
5. **与 ADR-0003 的关系**：`options.detail` **不计入** panel 嵌套层；不把 detail 提升为 panel 上的第二层 Group。

## Consequences

- object 与 array-of-object 在画布上均可编辑子字段，语义仍分别映射到 Group `elements` vs Control `options.detail`。
- `@jsonforms-studio/core` path / placement / commands 成为 detail 编辑源真相；Vue 画布只做适配。
- 导出的 JSON Forms ui-schema 保持标准 array `options.detail` 形状，运行时渲染器无需特殊处理。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 仅检查器编辑 detail（画布不展开） | 与「优先画布展开」产品要求不符；难发现可编辑字段 |
| 把 array 拆成 panel 上的 Group | 破坏 JSON Forms array Control 语义；预览/导出错误 |
| 允许向 detail 拖入任意属性 | item scope 与 panel scope 模型冲突；需 schema 编辑 |

## Changelog

- 2026-12-10：Accepted；画布展开 detail、path `/detail/`、同 detail 内重排、禁止跨出/拖入。
