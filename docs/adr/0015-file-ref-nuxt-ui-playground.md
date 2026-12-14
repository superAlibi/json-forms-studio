# ADR-0015：file-ref 字符串字段的设计器 → Nuxt UI JSON Forms 链路

- Status: **Accepted**（本链路首版；不合并待审）
- Date: 2026-12-11
- Deciders: jamie jojo / Project json-forms-designer
- Relates to: [ADR-0007](./0007-multi-framework-preview.md)、[ADR-0012](./0012-vue-uiless-and-ui-packages.md)、[ADR-0013](./0013-define-render-selection-context.md)

## Context

需要打通第一条完整链路：JSON Schema 中 `type: string` 且 `format: file-ref` 的属性，从设计器编辑 ui-schema，到自定义 JSON Forms renderer 按该 ui-schema 渲染。

设计器包仍然只编辑 ui-schema。JSON Forms 运行时不属于 `@jsonforms-studio/*` 产品包。把 Nuxt UI 与 JSON Forms 放进 Astro island 会碰到兼容问题，因此消费端放在独立 playground。

其他 UI 库与其他框架本阶段不做。

## Decision

1. **设计器扩展留在宿主**  
   playground 用 `defineRender` 覆盖 `options` 槽。tester 匹配 `isSlot("options")`、Control、解析后的 `jsonSchema.type === "string"` 且 `format === "file-ref"`。tester 与 renderer props 都收到选中的 `uiSchema` 和解析后的 `jsonSchema`。

2. **选项写入 Control `options`**  
   自定义 options 面板把最大上传数写到 `options.maxUploads`。

3. **消费端是 playground 内的 JSON Forms renderer set**  
   自定义 renderer 在渲染时读取 `format: file-ref` 与 `options.maxUploads`，用 Nuxt UI 画出字段。上传是本地 stub：选中的文件名保存为 `local:<filename>`，不发送到服务器。

4. **宿主是 `apps/playground`**  
   Nuxt 独立应用，端口 `4340`。文档可以链接到该应用的启动方式。设计器包不内置表单预览。该应用不启动、也不依赖 Astro 文档站。

## Consequences

- 包边界保持「只编辑 ui-schema」。
- 预览与自定义 JSON Forms renderer 只存在于 playground。
- `maxUploads` 未设置时，渲染器按 `1` 处理。
- 单文件值存字符串引用；`maxUploads > 1` 时存 JSON 字符串数组。

## Changelog

- 2026-12-11：Accepted；落地 file-ref 设计器 options 与 Nuxt UI JSON Forms playground。
- 2026-12-11：playground 宿主改为 Nuxt，端口仍为 `4340`。
- 2026-12-14：对齐 [ADR-0016](./0016-control-props-schema-adapter-split.md) — file-ref 控件与 `fileRefProps` 留在 `@jsonforms-studio/jsonforms-nuxt` 组件库内；options 读 `propsToSchema` 导出。
