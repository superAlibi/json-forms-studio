# ADR-0004：DnD 属性调色板与 schema 绑定

- Status: **Accepted**（v1 默认，2026-12-10）
- Date: 2026-12-10
- Deciders: jamie jojo / Project json-forms-designer

## Context

编辑面下方/中间是当前步骤 panel；右侧需要可拖入的 **json-schema property** 调色板（结构化类型树），并在顶部提供 **containers**。拖入后必须产生合法的 JSON Forms ui-schema 节点，且绑定到 schema 的 `scope`。

## Decision

1. **右侧调色板结构**（自上而下）：
   - **Containers** 区：可拖入的 grouping 容器（如 Vertical / Horizontal / Group）。
   - **Properties** 区：由输入的 json-schema 生成的类型化属性树（object 可展开；叶子为可拖属性）。
2. **拖入规则**：
   - 容器 → 可落在 panel 根，或任意 `VerticalLayout` / `HorizontalLayout` / `Group` 内（ADR-0003）。落入自身或后代时拒绝。深度达到 4 时警告，仍完成放置。
   - 属性叶子 → 可落在 panel 根或已存在的容器内，生成 `Control` + `scope`（JSON Pointer，如 `#/properties/name`）。
   - **object 节点可拖**：生成 `Group`（`label` 取 schema `title`）。嵌套 object 保留为嵌套 `Group`。落到已有容器内时同样保留该 Group 结构。
   - **array 节点可拖**：生成 JSON Forms `Control`，`scope` 指向该 array；若 `items` 为带 `properties` 的 object，写入 `options.detail` 为 `VerticalLayout`，其内 Control 使用 **item 相对** scope（如 `#/properties/message`），供默认 array renderer / detail 使用。
   - array **items 下的属性行**仅供树浏览，**不可**拖到 panel（那些 pointer 不是合法的顶层 panel Control scope）。
3. **绑定**：设计器不修改源 json-schema；只引用。删除/重命名 schema 属性时，悬空 `scope` 标记为 invalid（v1 最小：视觉警告 + 导出前校验）。
4. **同一属性多次拖入**：**允许**重复 `scope`（便于重复展示/只读副本）。`@jsonforms-studio/core` 提供 `ScopePolicy`: `allow` | `warn` | `block`；默认产品 UX 为 **warn**（仍写入），调色板根据全文档（所有 steps）used-scope 状态标记已用属性。
5. DnD 引擎：在 `@jsonforms-studio/vue-nuxt` 内选型；**适配逻辑**将指针事件映射到 `@jsonforms-studio/core` 命令式 API（`addControl`, `addContainer`, `moveNode`, `removeNode`），避免框架状态成为源真相。
6. **已用 scope 源真相**：从 `DesignerDocument` 全 steps 收集 Control `scope`（`collectUsedScopes` / `countScopeUsage`），供校验与调色板展示；非独立 UI 缓存。

## Consequences

- 调色板与 panel 解耦；换框架时只换 DnD 适配。
- 必须先有（或加载）json-schema 才能拖属性；无 schema 时 Properties 区为空状态。

## Alternatives considered

| 方案 | 说明 |
| --- | --- |
| 在设计器内同时编辑 json-schema | v1 非目标 |
| 仅列表、无树 | 对 nested object 不友好 |
| 把 Categorization 控件放进调色板 | 步骤已由 Tabs 表达，避免双重步骤模型 |

## Changelog

- 2026-12-10：Accepted；允许重复 scope；仅叶子可拖；命令 API 落在 `@jsonforms-studio/core`。
- 2026-12-10：调色板标记全局已用 scope；默认 `warn` 策略（可切 `block`）；状态由文档派生。
- 2026-12-10：开放 object → Group（± 子 Control）与 array → Control（+ `options.detail`）拖入；items 行不可拖。
- 2026-12-10：画布侧展开并编辑已放置 array 的 `options.detail`（ADR-0009）；不改变「items 行不可拖入 panel」规则。
- 2026-12-11：容器可落入其他布局；对象拖入保留嵌套 Group。
