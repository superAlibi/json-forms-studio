# ADR-0010：Inspector 属性分组（scalars 置顶 + options/rule 独立组）

- Status: **Accepted**
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

Control 的检查器原先把 `label` / `description`、`options.readonly`、Hide（`rule`）等字段平铺在同一列表。JSON Forms Control 上的 `options` 与 `rule` 是**深层对象**；数组 Control 还会带 `showSortButtons`、`elementLabelProp`、`detail` 等选项。平铺后难区分「控件本体」与「嵌套对象」，也不利于跨框架（Vue / React）保持一致布局。

## Decision

1. **`@jfs/core` 为源真相**：导出 Inspector 分组元数据与读写助手：
   - `buildControlInspectorGroups` / `buildControlInspectorGroupsFromDoc`
   - `readControlInspectorField` / `patchFromInspectorField`
   - 类型：`InspectorPropertyGroup`、`InspectorFieldDef`、…
2. **布局规则（固定顺序）**：
   1. **`basic`（`kind: "scalars"`）**：顶层非对象字段 — `scope`、`label`、`description`、`path`（及 detail 子字段提示）。
   2. **`options`（`kind: "object"`）**：JSON Forms `options` 组 — 通用 `readonly` / `showUnfocusedDescription`；**array Control** 额外暴露 `showSortButtons`、`elementLabelProp`，有 `detail` 时只读摘要（字段仍在画布编辑，见 ADR-0009）。
   3. **`rule`（`kind: "object"`）**：JSON Forms `rule` 组 — 设计器 Hide → `rule.effect = HIDE`（从不写 `options.hide`，见既有可见性约定）。
3. **`@jfs/designer-vue` / `@jfs/designer-react`** 均消费同一分组 API 渲染属性面板；UI chrome 可不同，**分组身份与顺序**不得分叉。
4. **删除按钮**不属于属性分组，仍放在各组之下的操作区。

## Consequences

- 宿主自定义 inspector 槽位时可复用 core 分组，避免各框架各自硬编码字段顺序。
- 扩展新的 `options.*` / `rule.*` 字段时，优先改 core 元数据，再由各 designer 自动渲染。
- `options.detail` 结构编辑仍在画布（ADR-0009）；Inspector 只展示摘要，避免双重编辑源。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅在 Vue 模板里手工分区 | 否 — React / 自定义槽位会漂移 |
| 把所有 `options` 键扁平进 basic | 否 — 违背「深层对象独立成组」 |
| 在 Inspector 内嵌完整 detail 树编辑 | 延后 — 与 ADR-0009 画布编辑重叠 |

## Related canvas layout note

Panel **root** still fills parent height; **children** inside the panel are content-sized and start-aligned by default (not stretched). Implemented in `@jfs/designer-vue` / `@jfs/designer-react` canvas chrome alongside this Inspector work.

## Changelog

- 2026-12-10：Accepted；落地 core 分组元数据与 Vue/React 消费。
- 2026-12-10：同 PR 附带画布「根铺满 / 子不拉伸」布局约定。
