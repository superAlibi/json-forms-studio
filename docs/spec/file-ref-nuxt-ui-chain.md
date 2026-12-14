# Spec：file-ref → Nuxt UI 链路

> 状态：**Accepted**（2026-12-11；2026-12-14 对齐 ADR-0016 控件 / 适配拆分）  
> 相关：[ADR-0015](../adr/0015-file-ref-nuxt-ui-playground.md)、[ADR-0016](../adr/0016-control-props-schema-adapter-split.md)、[control propsSchema](./control-props-schema-adapter.md)

## 范围

第一条完整链路只覆盖：

- JSON Schema `string` + `format: "file-ref"`
- Vue 设计器 + Nuxt UI chrome
- 由 **生成 propsSchema** 驱动的 options 编辑
- playground 内的 Nuxt UI JSON Forms **适配层** renderer（包装业务控件包）

其他 UI 库与框架不在本 spec 内。

## 包分工（演示用；主产品是工具）

| 包 | 职责 |
| --- | --- |
| `@jfs/props-schema` | **主产品**：Vite 插件 / CLI；options 辅助。消费者仓用它生成 propsSchema |
| `@jfs/control-file-ref-nuxt-ui` | 本仓 **demo** 控件：`component` + 生成 `propsSchema`（无 tester） |
| `@jfs/jsonforms-nuxt-ui` | **可选 companion**：file-ref `tester` + 适配 renderer |
| `apps/playground` | `defineRender` options 槽 + JSON Forms 预览 |

真实业务控件应写在消费者自己的 monorepo，而不是扩展本仓控件库。

## 设计器

宿主注册：

```ts
defineRender({
  name: "file-ref-options",
  tester: rankWith(
    10,
    isSlot("options"),
    uiSchemaIsControl(),
    schemaTypeIs("string"),
    schemaFormatIs("file-ref"),
  ),
  renderer: FileRefOptions,
})
```

`options` 槽的 tester 与 renderer props 包含选中 `uiSchema` 与解析后的 `jsonSchema`。面板从 `@jfs/control-file-ref-nuxt-ui` 的 `propsSchema` 列出字段（当前为 `maxUploads`），把用户输入写到该 Control 的 `options.*`（整数，受 schema `minimum` / `maximum` 约束）。

## 消费

playground 把当前步骤的 panel ui-schema 传给 `@jsonforms/vue`。renderer set 来自 `@jfs/jsonforms-nuxt-ui`。

file-ref **适配** renderer 的 tester 要求 string control 且 schema `format === "file-ref"`，rank 高于普通 string control。渲染时读取 `uischema.options.maxUploads`（缺省 `1`），交给 `@jfs/control-file-ref-nuxt-ui` 的 `component`。

字段显示当前上限，并阻止超过该数量的本地选择。`maxUploads` 变小且已有引用超出时，保留前 N 个引用。

## Stub

上传不访问服务器。选择文件后写入 `local:<filename>`。`maxUploads === 1` 时数据是单个字符串；否则是 JSON 数组字符串。

## 运行

```bash
pnpm --filter @jfs/playground dev
```

地址：`http://127.0.0.1:4340`
