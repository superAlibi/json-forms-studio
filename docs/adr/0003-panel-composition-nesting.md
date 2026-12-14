# ADR-0003：Panel 组合与布局嵌套

- Status: **Accepted**（2026-12-11 修订：允许布局嵌套）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

Panel 是当前步骤的根设计表面。用户可从调色板拖入容器与属性控件。JSON Forms 的 `VerticalLayout`、`HorizontalLayout` 与 `Group` 本身可以互相包含。过深的嵌套会让设计不够合理，但仍应允许继续编辑。

## Decision

1. **Panel 根**本身是容器（layout root），方向：`horizontal` | `vertical`，**默认 `vertical`**。已有子节点后仍允许切换根方向（仅改 root orientation）。
2. 根可直接承载：
   - **Controls**（绑定 json-schema 属性的叶子）
   - **Grouping containers**（`Group` / `HorizontalLayout` / `VerticalLayout`）
3. **嵌套**：`VerticalLayout`、`HorizontalLayout` 与 `Group` 可以互相嵌套。`Group` 与 Layout 同样计入深度。面板根为深度 0；根上的容器为深度 1。
4. **过深警告**：容器深度达到 **4** 或更深时，给出警告，说明该设计不够合理。警告不阻止放置、移动或继续编辑。
5. **硬拒绝**仅用于把容器放入自身或其后代。
6. 映射到 JSON Forms 时使用 `VerticalLayout` / `HorizontalLayout` / `Group`。拖入对象时按 schema 层级生成嵌套 `Group`（例如 Address 内保留 Coordinates）。已保存的展平文档仍可打开。
7. `Categorization` 编辑，以及数组 `options.detail` 内部再套布局，保持原有行为。

## Consequences

- 设计器可以编辑递归布局，并在深度达到 4 时提示设计不够合理。
- `@jsonforms-studio/core` 必须实现统一的路径、放置与嵌套校验，供各框架 UI 复用。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 除面板根外最多一层容器 | 无法保留对象的 schema 层级，也无法在布局中再放布局 |
| 超过深度后拒绝放置 | 过深嵌套应提示设计不够合理，而不是在技术上禁止 |
| 禁止一切内部容器（仅根 + controls） | 无法做简单分组/横排字段行 |

## Changelog

- 2026-12-10：Accepted；单层嵌套、`Group`/Layout 同级计数、允许事后改根方向。
- 2026-12-11：允许 `VerticalLayout` / `HorizontalLayout` / `Group` 嵌套；深度 4 起警告且不阻止编辑；仅拒绝容器进入自身或后代。
