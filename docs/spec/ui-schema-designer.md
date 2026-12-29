# Spec：JSON Forms UI Schema Designer（v1）

> 状态：**Accepted for v1 scaffolding**（2026-12-10）  
> 仓库：`json-forms-studio` · scope：`@jsonforms-studio` · 包：`@jsonforms-studio/core`、`@jsonforms-studio/vue-nuxt`  
> 宿主：**Vue 3 + Nuxt UI**（默认 Vite + Vue SPA）  
> 相关：[`project-context.md`](../project-context.md)、ADR-0001〜0006（均为 **Accepted**）

## 1. 概述

本产品是面向 [JSON Forms](https://jsonforms.io/) 的 **ui-schema 可视化设计器**：在既有 **json-schema** 上，通过多步骤 Tabs + 拖拽，编辑每个步骤独立的 ui-schema（panel）。

v1 交付物是 monorepo **`json-forms-studio`** 中的 **`@jsonforms-studio/vue-nuxt`**（Nuxt UI chrome）+ 框架无关的 **`@jsonforms-studio/core`**；不包含 React 设计器实现。勿与 `json-schema-editor` 混淆。

## 2. Personas 与主流程

### 2.1 Personas

| Persona | 诉求 |
| --- | --- |
| 表单设计者 | 快速把 schema 字段摆进多步骤布局，导出可给 JSON Forms 使用的 ui-schema |
| 前端集成者 | 在 Vue 应用中嵌入或运行 `@jsonforms-studio/vue-nuxt`，拿到稳定 JSON 文档 |
| 后续框架维护者 | 复用 `@jsonforms-studio/core`，另写 `@jsonforms-studio/react-shadcn` 等（v1 之后） |

### 2.2 主流程（Happy path）

1. 加载或粘贴 **json-schema**。
2. 使用 Tabs 创建多个步骤并命名。
3. 在右侧调色板将 **容器** 与 **属性** 拖入当前步骤 panel。
4. 调整根方向（默认 vertical）、嵌套分组、控件顺序与标签。
5. 导出 `DesignerDocument` 和/或 JSON Forms `{ schema, uischema }`。

### 2.3 次要流程

- 删除步骤（非空需确认）；步骤重排可为后续增强。
- 移除 panel 内节点；校验悬空 scope。
- 空 schema / 空步骤的引导态。

## 3. UI 结构

三栏（桌面，2026-12-10 确认）：左 = 拖拽源；中 = 结构；右 = 选中节点检查器。设计器**不**内置表单预览；`apps/playground` 可通过 `#preview` 插槽做多框架演示（ADR-0007）。产出经 Export。

```
┌──────────────────────────────────────────────────────────────────────────┐
│  App chrome（Nuxt UI）：标题 / 导入导出 / schema 状态                        │
├──────────────┬───────────────────────────────┬───────────────────────────┤
│  Palette     │  Steps：Tabs（+ 新增）           │  Inspector               │
│  Containers  ├───────────────────────────────┤  选中 Control / Layout    │
│  Properties  │  Active Step Panel（DnD）      │  label / description /   │
│  tree        │  root + nested layouts        │  options / orientation   │
└──────────────┴───────────────────────────────┴───────────────────────────┘
```

- **左侧**：Containers + json-schema 属性树（可拖入中栏）。
- **中栏**：Tabs + 当前步骤 panel；点击节点选中。Panel **根**默认铺满父容器高度；根内子节点默认**内容高度**（不纵向拉伸），但在垂直根上保持**全宽**（勿用 `items-start` 导致左贴窄条）。
- **右侧**：选中节点的 JSON Forms 选项检查器（无选中时可编辑 panel 根）。Control：**顶层标量字段置顶**；深层对象成组列于下方且默认可折叠——`options` 为 **Advanced options**，`rule` 为 **Side-effect conditions（副作用条件）**（ADR-0010）；`options` 组只放组件自己的设置，JSON Schema / JSON Forms 处理的属性保持隐藏（代码尚未跟进，差异见 ADR-0010）。
- **非目标**：`@jsonforms-studio/vue-nuxt` 内 Form preview / `@jsonforms-studio/preview-*` 包。playground 本地预览演示允许。
- 移动端：调色板 / 画布 / 检查器纵向堆叠。

## 4. 交互细节

### 4.1 Steps（Tabs）

- 新 Tab = 新 Step = 新独立 panel / ui-schema。
- 关闭 Tab = 删除该 Step（panel 非空时需确认）。
- **Tags**：文档备选；**v1 不实现**。
- 启动时 **1 个默认 Step**。
- 实现组件：Nuxt UI `Tabs`（或等价）。
- 编辑 Step chrome：`icon`（可选）、`title`（必填显示名，同步 `label`）、`description`（可选）。Tabs、画布标题与 DesignerDocument / Forms bundle 导出反映这些字段。

### 4.2 Panel

- Panel 即根设计表面。
- 方向：`horizontal` | `vertical`；**默认 `vertical`**；有子节点后仍可切换。
- 子节点：Control，或 `VerticalLayout` / `HorizontalLayout` / `Group`。这三种容器可以继续包含布局与控件。

### 4.3 Palette 与 DnD

| 拖拽源 | 可放置目标 | 结果 |
| --- | --- | --- |
| Container | Panel 根，或任意已有布局 / Group 内 | 新增容器；落入自身或后代时拒绝 |
| Property leaf | Panel 根或任意容器内 | `Control` + `scope`（允许重复 scope；默认 **warn**） |
| Property object | Panel 根或任意容器内 → `Group` | 嵌套 object 保留为嵌套 `Group`（Address 内的 Coordinates 保持嵌套） |
| Property array | Panel 根或任意容器内 | `Control` + array `scope`；object items 时带 `options.detail`（item 相对 scope） |
| 已有节点 | 同级重排 / 合法父级间移动 | `moveNode`；容器进入自身或后代时拒绝 |

画布在根与每一层容器内提供 **带 index 的插入槽**（项与项之间），拖拽已有节点落到槽位即可同级重排；`ui-schema` / `DesignerDocument` 的 `elements` 顺序随之同步。无 index 的根落点仍为末尾追加。Nuxt UI 画布按层级递归渲染嵌套布局。React 画布递归渲染嵌套布局；React 目前不以拖拽编辑，因此不新增拖拽。

array **items** 下的属性行只读浏览，不可拖入 panel。已放入 panel 的 array Control（object items）在画布上展开 `options.detail` 子字段，可选择、检查器编辑与同 detail 内重排（ADR-0009）；不可把 detail 子节点拖出，也不可从调色板拖入 detail。

**已用属性：** 调色板根据全文档（所有 steps）Control `scope` 派生 used 状态并高亮（`Used ×N`）。重复拖入默认 toast 警告仍允许；`ScopePolicy=block` 可硬拒绝（见 ADR-0004）。

**删除：** 画布节点可删除（悬停/选中垃圾桶、检查器「Remove from panel」、`Delete`/`Backspace`）。删除 Control 或含 Control 的容器后，used-scope 计数立即按文档重算，以便把同一属性放到其他步骤。

### 4.4 空状态

- 无 json-schema：Properties 区提示导入；Containers 仍可用。
- 步骤 panel 无子节点：显示「从右侧拖入容器或字段」。
- 启动即有默认 Step。

### 4.5 嵌套

`VerticalLayout`、`HorizontalLayout` 与 `Group` 可以嵌套。面板根深度为 0，根上的容器深度为 1。

当任一容器深度达到 **4** 或更深时，设计器显示警告：该设计不够合理。警告不阻止放置，节点仍可选择、编辑、移动和删除。

唯一的硬拒绝是把容器放入自身或其后代。

已保存的展平对象文档（嵌套字段与父字段并列在同一个 `Group` 中）仍可打开。

## 5. 数据模型

见 [ADR-0005](../adr/0005-designer-document-serialization.md)。摘要：

- `DesignerDocument.version = 1`（实现于 `@jsonforms-studio/core`）
- `jsonSchema`（v1 默认内联）+ `steps[]`（`id`, `label`, 可选 `title`/`description`/`icon`, `panel`）
- `panel` → JSON Forms layout/control 子集
- 属性通过 `scope`（JSON Pointer）绑定
- 嵌套布局文档可以导入；结构损坏的 `elements` 在 load 时拒绝。深度达到 4 的文档可以打开，并显示警告。Categorization 导出可选

### 5.1 与 JSON Forms 的对应

| 设计器概念 | JSON Forms ui-schema |
| --- | --- |
| Panel 根 vertical/horizontal | `VerticalLayout` / `HorizontalLayout` |
| 嵌套分组 | `Group`、`VerticalLayout`、`HorizontalLayout`，可继续嵌套 |
| 字段 | `Control` + `scope` |
| 多步骤（导出选项） | 多个 uischema，或 `Categorization`/`Category` |

## 6. 技术约束（v1）

| 项 | 要求 |
| --- | --- |
| 仓库 | `json-forms-studio`（非 `json-schema-editor`） |
| Monorepo | pnpm + TypeScript；`@jsonforms-studio/core` + `@jsonforms-studio/vue-nuxt`（ADR-0001） |
| UI | Vue 3；chrome = Nuxt UI（ADR-0006） |
| App 壳 | **Vite + Vue SPA** + `@nuxt/ui`；Nuxt app 可选非默认 |
| JSON Forms | `@jsonforms/core` + `@jsonforms/vue`（预览若需要） |
| 测试 | `@jsonforms-studio/core` 单测覆盖嵌套放置、自身/后代拒绝、深度警告、对象嵌套与导入；Vue 包做关键交互测 |

### 6.1 Nuxt UI 依赖含义（实现注意）

- 设计器 **不必须** 是 Nuxt 应用；默认 Vite Vue 宿主即可使用 Nuxt UI。
- 需配置 Tailwind 与 `UApp`；注意 auto-import 与 typecheck 顺序。
- 无路由场景使用 `router: false`。
- `@jsonforms-studio/core` 保持 framework-agnostic，零 Nuxt UI 依赖。

## 7. 非目标（v1 Out of scope）

- React / Angular 设计器包的实现与发布。
- 完整 json-schema 可视化编辑（增删改字段类型等）。
- `Categorization` 画布编辑；数组 `options.detail` 内部再套布局。
- 完整规则引擎（JSON Forms `rule`）可视化编辑（条件表达式等）。v1 检查器「Hide」**只**写入始终生效的 `rule.effect = HIDE`；**不**使用 / 不保留 `options.hide` 或 `options.hidden`（导入或切换时会剥离遗留字段）。
- 协作/实时多人编辑、云端保存后端。
- Tags 步骤 chrome；独立 `apps/playground`。

## 8. v1 验收标准

1. **步骤**：可新增/切换/删除 Tabs；每步 panel 内容互不影响。
2. **Panel**：默认垂直布局；可切换水平/垂直。
3. **嵌套**：布局可以嵌套；深度达到 4 时警告设计不够合理，且不阻止编辑。把容器放入自身或后代时拒绝。
4. **Palette**：顶部 containers + 下方 schema 属性树；叶子 / object / array 可拖入（object→嵌套 Group，array→Control+detail）。
5. **绑定**：Control 带正确 `scope`；导出 JSON 可被 JSON Forms（Vue）消费或通过文档化映射消费。
6. **持久化**：可导出/再导入 `DesignerDocument` 且往返一致（在合法文档前提下）。
7. **删除**：可从 panel 移除选中 Control/容器；used-scope 随之更新。
8. **重排**：可拖拽画布同级 Control/容器到插入槽，更新 panel `elements` 顺序并反映到导出 ui-schema。
9. **技术**：`@jsonforms-studio/vue-nuxt`（Vue + Nuxt UI）+ `@jsonforms-studio/core`；`json-forms-studio` 为 pnpm+TS monorepo。
10. **文档**：ADR/Spec 与实现无未记录的重大偏离。

## 9. 已锁定决策（原开放点）

| 点 | v1 决定 |
| --- | --- |
| Tabs vs Tags | Tabs only；Tags 不实现 |
| 重复 `scope` | 允许 |
| Categorization 导出 | 可选，不阻塞 |
| App 壳 | Vite + Vue SPA |
| 包布局 / 命名 | `packages/core` → `@jsonforms-studio/core`；`packages/vue-nuxt` → `@jsonforms-studio/vue-nuxt` |
| 仓库名 | `json-forms-studio`（非 `json-schema-editor`） |

### Changelog

- 2026-12-10：命名与全部 v1 默认标为 Accepted；可进入脚手架。
- 2026-12-10：布局改为左调色板 / 中画布 / 右检查器（JFD-6）；曾含底部预览，后按用户澄清移除。
- 2026-12-10：设计器不提供 Form preview；playground 可本地多框架预览（ADR-0007 修订）。
- 2026-12-10：panel 节点可删除；used-scope 随文档重算。
- 2026-12-10：Step 支持 icon / title / description 编辑与导出。
- 2026-12-10：Control hide 仅用 JSON Forms `rule` HIDE；剥离 `options.hide`/`hidden`（JFD-11）。
- 2026-12-10：容器 Layout type 切换反映到画布子项排列（Horizontal 横排）。
- 2026-12-10：画布同级节点可通过带 index 的插入槽拖拽重排；导出 ui-schema 顺序同步。
- 2026-12-10：object → Group（± 子 Control）与 array → Control（`options.detail`）可从调色板拖入。
- 2026-12-10：画布展开 array `options.detail` 子字段（选中 / 检查器 / 同 detail 重排）；见 ADR-0009。
- 2026-12-10：Inspector Control 属性分组 — scalars 置顶，`options`/`rule` 独立对象组（含 array options）；见 ADR-0010。
- 2026-12-10：`options`/`rule` 改为默认可折叠高级区（Advanced options / Side-effect conditions · 副作用条件）。
- 2026-12-10：`defineRender` 选中上下文契约（uiSchema + resolved jsonSchema；options/rule 细粒度槽）见 [define-render-selection-context.md](./define-render-selection-context.md) / ADR-0013。
- 2026-12-11：允许布局嵌套；深度 4 起警告且不阻止编辑；对象拖入保留嵌套 Group。见 ADR-0003。
- 2026-12-29：`options` 组只放组件自己的设置；见 ADR-0010 修订与文档站「高级选项的边界」。
