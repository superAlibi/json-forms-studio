# ADR-0010：Inspector 属性分组（scalars 置顶 + options/rule 可折叠高级组）

- Status: **Accepted**
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

Control 的检查器原先把 `label` / `description`、`options.readonly`、Hide（`rule`）等字段平铺在同一列表。JSON Forms Control 上的 `options` 与 `rule` 是**深层对象**；数组 Control 还会带 `showSortButtons`、`elementLabelProp`、`detail` 等选项。平铺后难区分「控件本体」与「嵌套对象」，也不利于跨框架（Vue / React）保持一致布局。

用户进一步要求：深层对象组应作为**高级区**，默认可折叠，避免干扰基础字段编辑；`rule` 应按「副作用条件」（何时/如何施加 HIDE 等 effect）理解，而不是与 label 等基础字段混排。

## Decision

1. **`@jsonforms-studio/core` 为源真相**：导出 Inspector 分组元数据与读写助手：
   - `buildControlInspectorGroups` / `buildControlInspectorGroupsFromDoc`
   - `readControlInspectorField` / `patchFromInspectorField`
   - 类型：`InspectorPropertyGroup`（含 `collapsible` / `defaultCollapsed` / `subtitle`）、`InspectorFieldDef`、…
2. **布局规则（固定顺序）**：
   1. **`basic`（`kind: "scalars"`）**：顶层非对象字段 — `scope`、只读 `path`（紧挨 Scope；detail 子字段提示紧随其后）、`label`、`description`。**始终展开**。
   2. **`options`（`kind: "object"`）**：**Advanced options** — 只放组件自己的设置（来自 `propsSchema`，写入 `uiSchema.options`）。JSON Schema 自带的属性与 JSON Forms 处理的属性不在此手工设置，保持隐藏（2026-12-29 修订）。**可折叠，默认折叠**。
      - **实现差异**：`optionsGroup` 目前仍写死 `readonly` / `showUnfocusedDescription`；array Control 另有 `showSortButtons`、`elementLabelProp` 与只读的 `detail` 摘要。这是修订前的字段，待后续代码变更移除。
   3. **`rule`（`kind: "object"`）**：**Side-effect conditions / 副作用条件** — 说明何时/如何施加 JSON Forms `rule` effect（设计器 Hide → `rule.effect = HIDE`；从不写 `options.hide`）。与 `options` 同级放置、**可折叠，默认折叠**；不与 basic 混排。
3. **`@jsonforms-studio/vue-nuxt` / `@jsonforms-studio/react-shadcn`** 均消费同一分组 API；UI chrome 可不同，**分组身份、顺序、可折叠语义**不得分叉。复选框等字段的 **UI 标签**使用短名（如 `readonly`），**不得**再拼上 `options.` / `rule.` 前缀；`field.id` 仍为完整路径（如 `options.readonly`）供读写/patch。
4. **删除按钮**不属于属性分组，仍放在各组之下的操作区。

## Consequences

- 宿主自定义 inspector 槽位时可复用 core 分组，避免各框架各自硬编码字段顺序与折叠行为。
- 扩展新的 `rule.*` 字段时，优先改 core 元数据，再由各 designer 自动渲染；`options` 的字段来自组件库导出的 `propsSchema`，不在 core 里新增。
- `options.detail` 结构编辑仍在画布（ADR-0009）；Inspector 只展示摘要，避免双重编辑源。
- 默认折叠降低「高级」噪声；需要时用户再展开编辑组件设置或副作用条件。

## Alternatives considered

| 方案 | 结论 |
| --- | --- |
| 仅在 Vue 模板里手工分区 | 否 — React / 自定义槽位会漂移 |
| 把所有 `options` 键扁平进 basic | 否 — 违背「深层对象独立成组」 |
| `options`/`rule` 始终展开 | 否 — 用户要求 advanced / 可折叠 |
| 在 Inspector 内嵌完整 detail 树编辑 | 延后 — 与 ADR-0009 画布编辑重叠 |

## Related canvas layout note

Panel **root** still fills parent height. Vertical panel children keep **content height** (no `flex-grow` / vertical stretch) but take **full panel width** (`items-stretch` / `w-full` on the column axis). Do **not** use `items-start` on a vertical root list — that also shrinks cross-axis width and leaves a left-biased layout. Horizontal roots may still use `items-start` so row children do not stretch in height.

## Changelog

- 2026-12-10：Accepted；落地 core 分组元数据与 Vue/React 消费。
- 2026-12-10：同 PR 附带画布「根铺满 / 子不拉伸」布局约定。
- 2026-12-10：`options` → Advanced options（可折叠）；`rule` → Side-effect conditions / 副作用条件（可折叠）。
- 2026-12-10：画布澄清 — 子项内容高度 + 全宽（非 `items-start` 左贴）。
- 2026-12-10：UI 字段标签去掉 `options.` / `rule.` 前缀（如显示 `readonly`）；`field.id` 仍保留完整路径供 patch。
- 2026-12-10：帮助 description / hint 同样禁止 `options.*` / `rule.*` 点分路径（仅保留短名与自然语言说明）。
- 2026-12-11：`basic` 中只读 `path` 紧挨 `scope`，其后为 `label`、`description`。
- 2026-12-29：修订 `options` 组范围 — 只放组件自己的设置，JSON Schema / JSON Forms 处理的属性保持隐藏；代码尚未跟进。理由与依据见文档站「高级选项的边界」（`apps/docs/src/content/docs/advanced/options-boundary.md`）。
