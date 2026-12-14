# ADR-0005：设计器文档状态与序列化格式

- Status: **Accepted**（v1 默认，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

设计器内存状态（多步骤、每步 panel、选中项、校验问题）需要可保存/导出，并与 JSON Forms 生态对接。若直接把 Vue 组件树当持久化格式，跨框架与审计都不可行。

## Decision

1. **源真相**：`DesignerDocument`（纯 JSON / TS 类型，存于 **`@jsonforms-studio/core`**），大致形状：

```ts
type DesignerDocument = {
  version: 1
  jsonSchema: JsonSchema // v1：默认内联副本
  steps: Step[]
  activeStepId?: string
}

type Step = {
  id: string
  label: string // Category / 短名；编辑 title 时同步
  title?: string
  description?: string
  icon?: string // e.g. i-lucide-user
  panel: PanelNode // root layout + nested layouts
}

type PanelNode = {
  type: 'VerticalLayout' | 'HorizontalLayout' // root
  elements: Array<ContainerNode | ControlNode>
}

type ContainerNode = {
  type: 'VerticalLayout' | 'HorizontalLayout' | 'Group'
  label?: string // Group
  elements: Array<ContainerNode | ControlNode> // 可继续嵌套布局
}

type ControlNode = {
  type: 'Control'
  scope: string // JSON Pointer
  label?: string | boolean
}
```

2. **导出**：
   - **Designer JSON**：完整 `DesignerDocument`（往返编辑）——v1 必做。
   - **JSON Forms bundle**：`{ schema, uischema }` 或按步多个 uischema；多步 **可选** 合成 `Categorization`（见 ADR-0002）——不阻塞主路径。
3. **不序列化**：瞬时 UI 状态（拖拽 ghost、popover 开闭）不进文档；`activeStepId` 可保留以改善 UX。
4. **版本字段**：`version: 1`；破坏性变更走迁移函数。
5. **非法文档**：结构损坏时 load **拒绝并报错**（不自动深修）。嵌套布局（含深度达到 4 的文档）可以导入；展平的旧文档仍可打开。

## Consequences

- 框架包只做视图；持久化与校验集中在 `@jsonforms-studio/core`。
- 递归布局类型允许嵌套文档往返；结构损坏仍在导入边界被拦住。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 仅存最终 uischema | 丢失步骤元数据与设计器往返能力 |
| YAML / 二进制 | 无必要；JSON 与 JSON Forms 一致 |

## Changelog

- 2026-12-10：Accepted；json-schema 默认内联；非法文档拒绝；Categorization 导出可选。
- 2026-12-10：Step 增加可选 `title` / `description` / `icon`；Forms bundle 的 per-step 条目带上这些元数据。
- 2026-12-11：容器 `elements` 可包含嵌套布局；嵌套文档可导入。
