/**
 * Playground chrome and file-ref demo strings.
 * Locale codes match the designer catalogs (`en` / `zh`); hosts pass the same
 * code the designer receives on its `locale` prop.
 */
export type PlaygroundLocale = "en" | "zh"

export type PlaygroundMessages = {
  pageTitle: string
  eyebrow: string
  title: string
  loadSample: string
  exportBundle: string
  localeLabel: string
  previewTitle: string
  previewHint: string
  formData: string
  activeUiSchema: string
  exportedBundle: string
  sampleSchemaTitle: string
  resolvedSchema: string
  formatLabel: string
  maxUploadCount: string
  maxUploadCountHint: string
  currentMaxUploads: string
  maxFiles: string
  remove: string
  uploadStubHint: string
  addItem: string
  removeItem: string
  itemLabel: string
  samplesLabel: string
  sampleFileRef: string
  sampleObject: string
  sampleArray: string
  unsupportedControl: string
  noticeKeptOne: string
  noticeKeptMany: string
  noticeLimitOne: string
  noticeLimitMany: string
  noticeExceededOne: string
  noticeExceededMany: string
}

export const playgroundEn: PlaygroundMessages = {
  pageTitle: "JSON Forms Studio · file-ref playground",
  eyebrow: "Standalone playground",
  title: "file-ref · Nuxt UI chain",
  loadSample: "Load sample",
  exportBundle: "Export ui-schema bundle",
  localeLabel: "Locale",
  previewTitle: "JSON Forms · Nuxt UI",
  previewHint:
    "Consumes the active step ui-schema. File upload stays in the browser.",
  formData: "Form data",
  activeUiSchema: "Active ui-schema",
  exportedBundle: "Exported bundle",
  sampleSchemaTitle: "Sample schema title",
  resolvedSchema: "Resolved schema",
  formatLabel: "format",
  maxUploadCount: "Max upload count",
  maxUploadCountHint: "Written to the control options as maxUploads.",
  currentMaxUploads: "Current options.maxUploads",
  maxFiles: "Max files",
  remove: "Remove",
  uploadStubHint:
    "Upload is stubbed. Selected names are stored as local file references.",
  addItem: "Add item",
  removeItem: "Remove item",
  itemLabel: "Item {index}",
  samplesLabel: "Samples",
  sampleFileRef: "File references",
  sampleObject: "Object (nested)",
  sampleArray: "Array (items)",
  unsupportedControl: "Unsupported control at {path}",
  noticeKeptOne:
    "Kept the first {count} file reference after maxUploads changed.",
  noticeKeptMany:
    "Kept the first {count} file references after maxUploads changed.",
  noticeLimitOne: "This field accepts at most {count} file.",
  noticeLimitMany: "This field accepts at most {count} files.",
  noticeExceededOne:
    "Added {added}; {rejected} file exceeded maxUploads {max}.",
  noticeExceededMany:
    "Added {added}; {rejected} files exceeded maxUploads {max}.",
}

export const playgroundZh: PlaygroundMessages = {
  pageTitle: "JSON Forms Studio · file-ref 演练场",
  eyebrow: "独立演练场",
  title: "file-ref · Nuxt UI 链路",
  loadSample: "加载示例",
  exportBundle: "导出 ui-schema 包",
  localeLabel: "语言",
  previewTitle: "JSON Forms · Nuxt UI",
  previewHint: "消费当前步骤的 ui-schema。文件上传留在浏览器中。",
  formData: "表单数据",
  activeUiSchema: "当前 ui-schema",
  exportedBundle: "已导出的包",
  sampleSchemaTitle: "示例 schema 标题",
  resolvedSchema: "解析后的 schema",
  formatLabel: "format",
  maxUploadCount: "最大上传数量",
  maxUploadCountHint: "写入控件 options 的 maxUploads。",
  currentMaxUploads: "当前 options.maxUploads",
  maxFiles: "最多文件",
  remove: "移除",
  uploadStubHint: "上传为本地占位。选中的文件名保存为本地文件引用。",
  addItem: "添加一项",
  removeItem: "移除该项",
  itemLabel: "第 {index} 项",
  samplesLabel: "示例",
  sampleFileRef: "文件引用",
  sampleObject: "对象（嵌套属性）",
  sampleArray: "数组（条目）",
  unsupportedControl: "不支持的控件：{path}",
  noticeKeptOne: "maxUploads 变更后保留了前 {count} 个文件引用。",
  noticeKeptMany: "maxUploads 变更后保留了前 {count} 个文件引用。",
  noticeLimitOne: "此字段最多接受 {count} 个文件。",
  noticeLimitMany: "此字段最多接受 {count} 个文件。",
  noticeExceededOne:
    "已添加 {added} 个；另有 {rejected} 个文件超出 maxUploads {max}。",
  noticeExceededMany:
    "已添加 {added} 个；另有 {rejected} 个文件超出 maxUploads {max}。",
}

const catalogs: Record<PlaygroundLocale, PlaygroundMessages> = {
  en: playgroundEn,
  zh: playgroundZh,
}

/** Exact match on `en` / `zh`. Unknown values fall back to English. */
export function normalizeLocale(
  value: string | null | undefined,
): PlaygroundLocale {
  return value === "zh" ? "zh" : "en"
}

export function resolvePlaygroundMessages(
  locale: string | null | undefined,
): PlaygroundMessages {
  return catalogs[normalizeLocale(locale)]
}

export function formatMessage(
  template: string,
  params: Record<string, string | number>,
): string {
  let text = template
  for (const [name, value] of Object.entries(params)) {
    text = text.split(`{${name}}`).join(String(value))
  }
  return text
}
