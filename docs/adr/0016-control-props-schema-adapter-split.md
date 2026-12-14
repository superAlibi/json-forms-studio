# ADR-0016：propsSchema 构建工具为主产品；控件与 JSON Forms 适配为可选配套

- Status: **Accepted**（2026-12-14；用户纠正 framing 同日落地）
- Date: 2026-12-14
- Deciders: jamie jojo / Project json-forms-studio
- Relates to: [ADR-0001](./0001-monorepo-and-package-boundaries.md)、[ADR-0012](./0012-vue-uiless-and-ui-packages.md)、[ADR-0015](./0015-file-ref-nuxt-ui-playground.md)

## 立项初衷 / Founding scope（必读）

本库面向的 UI 控件配置 **故意不支持** 函数 props，以及其它深度绑定到运行时内存的值（回调、`on*` 事件、以函数形式出现的 slots、闭包、组件实例引用等）。

原因：设计器产出的是可序列化的 **ui-schema**（含 `options`）。配置必须能进 JSON、能落盘、能跨会话恢复。函数与运行时对象无法进入该模型。

因此配置面被表达为 **`propsSchema`**（可序列化 props 的 JSON Schema），由设计器写入 `uiSchema.options`，再由运行时 / 适配层读回并传给控件。生成器排除函数 / slots / events **不是临时缺口**，而是产品使用范围本身。

需要函数式行为时：留在宿主运行时（适配层、应用代码）里接线，**不要**试图经设计器 options / propsSchema 传递。

## Context

file-ref 链路已证明：设计器把可序列化选项写入 `uiSchema.options`，JSON Forms 自定义 renderer 再读取。下一步容易误写成「把整套业务 UI 库长期养在 `json-forms-studio` 里」。

实际主交付是 **构建 / 编译期工具**：在消费者自己的 monorepo 里，用 Vite（或等价）插件把 TypeScript props 声明转成 `propsSchema`。Studio / 设计器是生态的一部分；本仓内的业务控件与 `@jfs/jsonforms-*` 只是 **可选示例 / companion**，用来演示契约，而不是要求所有 UI 都住在这里。

需要固定的契约：

1. **工具**：`@jfs/props-schema`（Vite 插件 + CLI）在 build 时从 TS props 生成 `propsSchema`（仅可序列化字段；排除函数 / slots / events）。
2. **消费者控件包**（通常在消费者 monorepo）：只导出 `component` + 生成的 `propsSchema`；**无** `tester`；**无**手写 propsSchema。
3. **可选 JSON Forms companion**（如 `@jfs/jsonforms-nuxt-ui`）：独立 npm 包，演示如何对上述控件注册 `tester` / custom renderer；宿主可换自己的 UI 库，用同样模式自建适配包。
4. **设计器 options**：消费 `propsSchema`，把可序列化值写入 `uiSchema.options`。

## Decision

0. **可序列化配置是硬边界（立项范围）**  
   - propsSchema / `uiSchema.options` 只承载 JSON 可表示的值。  
   - 函数 props、运行时内存绑定 **不在支持范围内**（见上文「立项初衷」）。

1. **本仓主产品是 `@jfs/props-schema`**  
   - Vite 配置集成：`propsSchemaPlugin`（`@jfs/props-schema/vite`）。  
   - CLI：`jfs-props-schema generate`（CI / 无 Vite 场景）。  
   - 浏览器安全辅助：`@jfs/props-schema/options`（设计器面板读写 options）。  
   - **不**把「完整业务 UI 组件库」当作本仓目标。

2. **业务控件包住在消费者 monorepo（典型路径）**  
   - 安装并配置本仓发布的 Vite 插件。  
   - 导出契约：`component` + 构建生成的 `propsSchema`。  
   - 本仓可保留 **最小 demo 控件**（如 `@jfs/control-file-ref-nuxt-ui`）仅用于 playground / 文档，不视为要在此扩展成全量控件库。

3. **`@jfs/jsonforms-*` 为可选 companion**  
   - 与工具包独立发布；不合并进插件。  
   - 演示：tester 排名、包装业务控件、把 `uiSchema.options` 传入 props。  
   - 宿主可完全自建等价适配层。

4. **设计器 / Studio**  
   - 继续只编辑 ui-schema；options 面板读控件包的 `propsSchema`。  
   - 与 JSON Forms 运行时 / 控件包保持分离（ADR-0012）。

5. **文档必须写清用法流与立项范围**  
   开篇说明「无可序列化之外的函数 props」→ 安装并配置 Vite 插件 → 在消费者 monorepo 编写控件包 →（可选）使用或仿照 `@jfs/jsonforms-*` 注册 custom renderer → 设计器 options 消费 propsSchema。

## Consequences

- PR / 迭代优先打磨插件 DX、生成正确性与文档；本仓 demo 控件保持最小。  
- 消费者不被迫把 UI 库迁入 `json-forms-studio`。  
- 不会出现「以后支持把回调写进 options」的隐含承诺；需要回调时在宿主 / 适配层接线。  
- ADR-0015 的 file-ref playground 链路保留为端到端演示。  
- 生成器 Node 侧 only；浏览器只导入 `/options`。

## Alternatives considered

| 方案 | 为何不选 |
| --- | --- |
| 在本仓实现整套业务 UI 库 | 与「我们交付工具」冲突；控件应在消费者仓 |
| 控件包导出 tester | 绑死 JSON Forms，无法给其它运行时复用 |
| 把 jsonforms companion 并进插件包 | 工具与可选运行时示例边界混乱 |
| 手写 propsSchema | 与 TS 不同步 |
| 经 ui-schema 传递函数 / 运行时引用 | 无法序列化；违背立项初衷 |

## Changelog

- 2026-12-14：Accepted；落地 `@jfs/props-schema`、最小 demo 控件、适配 companion 接线。  
- 2026-12-14：用户纠正 framing — 主产品为构建插件工具链；控件与 jsonforms-* 为可选配套 / 本仓 demo。  
- 2026-12-14：明确立项初衷 — 不支持函数 props / 运行时内存绑定；propsSchema + `uiSchema.options` 只承载可序列化配置。
