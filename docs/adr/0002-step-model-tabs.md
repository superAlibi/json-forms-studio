# ADR-0002：步骤模型（Tabs → per-step ui-schema）

- Status: **Accepted**（v1 默认，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

多步骤表单需要清晰的编辑 UX：用户在步骤间切换时，编辑面应只反映当前步骤的 ui-schema。Kickoff 允许 Tab 或 Tag 增删；默认倾向 Tabs。

## Decision

1. **v1 步骤 chrome = Tabs**（Nuxt UI Tabs 或等价组件）。Tags 仅文档备选，**v1 不实现**。
2. 每个 Tab = 一个 **Step**：
   - 稳定 `id`
   - 可编辑 chrome：`title`（主显示名，同步到 `label` 以兼容 Categorization）、可选 `icon`、可选 `description`
   - 独立 `panel`（根 ui-schema 片段）
3. 新增 / 关闭 Tab 即增删 Step；切换 Tab 只切换活动 `stepId`，不合并 schema。关闭非空 Step 时需确认。
4. 启动时提供 **1 个默认 Step**。
5. 导出到 JSON Forms 时，支持「设计器文档 + 每步独立 ui-schema」；**可选**映射为顶层 `Categorization` + 多个 `Category`（见 ADR-0005）。**编辑期**以 Step 列表为源真相，不以 Categorization 为唯一内存模型。

## Consequences

- 步骤与 panel 1:1，避免「一个大 ui-schema 内切 tab」与设计器状态纠缠。
- 运行时若使用 Categorization，需在导出层做映射；导入时需可逆或给出降级策略。

## Alternatives considered

| 方案 | 说明 |
| --- | --- |
| Tags 默认 | 视觉更轻，但多步骤语义弱于 Tabs；v1 不做 |
| 直接以 Categorization 为编辑模型 | 与「每步独立 panel」和单层嵌套约束耦合过紧，不采用 |

## Changelog

- 2026-12-10：Accepted；v1 = Tabs only；Categorization 导出可选。
- 2026-12-10：Step 可编辑 icon / title / description；Tabs 与导出反映这些字段。
