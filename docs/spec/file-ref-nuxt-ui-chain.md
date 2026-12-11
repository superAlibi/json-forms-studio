# Spec：file-ref → Nuxt UI 链路

> 状态：**Accepted**（2026-12-11）  
> 相关：[ADR-0015](../adr/0015-file-ref-nuxt-ui-playground.md)

## 范围

第一条完整链路只覆盖：

- JSON Schema `string` + `format: "file-ref"`
- Vue 设计器 + Nuxt UI chrome
- 自定义 options 编辑
- playground 内的 Nuxt UI JSON Forms renderer

其他 UI 库与框架不在本 spec 内。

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

`options` 槽的 tester 与 renderer props 包含选中 `uiSchema` 与解析后的 `jsonSchema`。面板把用户选择的上限写到该 Control 的 `options.maxUploads`（整数，最小 1）。

## 消费

playground 把当前步骤的 panel ui-schema 传给 `@jsonforms/vue`。renderer set 使用 Nuxt UI。

file-ref renderer 的 tester 要求 string control 且 schema `format === "file-ref"`，rank 高于普通 string control。渲染时读取 `uischema.options.maxUploads`；缺省为 `1`。

字段显示当前上限，并阻止超过该数量的本地选择。`maxUploads` 变小且已有引用超出时，保留前 N 个引用。

## Stub

上传不访问服务器。选择文件后写入 `local:<filename>`。`maxUploads === 1` 时数据是单个字符串；否则是 JSON 数组字符串。

## 运行

```bash
pnpm --filter @jfs/playground dev
```

地址：`http://127.0.0.1:4340`
