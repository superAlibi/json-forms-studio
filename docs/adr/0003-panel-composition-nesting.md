# ADR-0003：Panel 组合与单层容器嵌套

- Status: **Accepted**（v1 默认，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

Panel 是当前步骤的根设计表面。用户可从调色板拖入容器与属性控件。若允许任意深度嵌套，表单难管理，也与「用多步骤拆复杂度」的产品意图冲突。

## Decision

1. **Panel 根**本身是容器（layout root），方向：`horizontal` | `vertical`，**默认 `vertical`**。已有子节点后仍允许切换根方向（仅改 root orientation）。
2. 根可直接承载：
   - **Controls**（绑定 json-schema 属性的叶子）
   - **Grouping containers**（如 `Group` / 额外的 `HorizontalLayout` | `VerticalLayout`）
3. **嵌套上限**：除 panel 根外，内部 **最多再一层** grouping container。`Group` 与 Layout **同级计数**（都占用那「一层」）。  
   合法深度：`PanelRoot → (Control | Container → Control*)*`；禁止 `Container → Container → …`。
4. DnD / 校验层在放置时拒绝超深嵌套，并给出可理解提示（见 Spec）。
5. 映射到 JSON Forms 时，根与单层容器优先使用 `VerticalLayout` / `HorizontalLayout` / `Group`；不在 v1 设计器内提供任意递归 layout 编辑。

## Consequences

- 复杂度可控；与多步骤模型互补。
- 部分高级 JSON Forms 布局无法在设计器内「原样深嵌」编辑——属有意非目标。
- `@jfs/core` 必须实现统一的 nesting 校验，供各框架 UI 复用。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 任意深度嵌套 | Kickoff 明确禁止 |
| 禁止一切内部容器（仅根 + controls） | 无法做简单分组/横排字段行 |
| 两层以上但有上限 UI | 仍易失控；与当前产品约束不符 |

## Changelog

- 2026-12-10：Accepted；单层嵌套、`Group`/Layout 同级计数、允许事后改根方向。
