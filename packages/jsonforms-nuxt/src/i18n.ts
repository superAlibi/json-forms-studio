import { computed, ref } from "vue"

/** Locale codes the renderer strings ship with. Hosts pass the same codes the designer uses. */
export type JsonFormsNuxtUiLocale = "en" | "zh"

export type JsonFormsNuxtUiMessages = {
  maxFiles: string
  remove: string
  uploadStubHint: string
  addItem: string
  removeItem: string
  itemLabel: string
  unsupportedControl: string
  noticeKeptOne: string
  noticeKeptMany: string
  noticeLimitOne: string
  noticeLimitMany: string
  noticeExceededOne: string
  noticeExceededMany: string
  dropHint: string
  ocrBadge: string
  emptyCardHint: string
  reorderHint: string
  previewStub: string
  /**
   * Locale labels for known propsSchema / oneOf const values
   * (designer EnumControl + similar selects).
   */
  enumOptionLabels: Record<string, string>
}

export const jsonFormsNuxtUiEn: JsonFormsNuxtUiMessages = {
  maxFiles: "Max files",
  remove: "Remove",
  uploadStubHint:
    "Upload is stubbed. Selected names are stored as local file references.",
  addItem: "Add item",
  removeItem: "Remove item",
  itemLabel: "Item {index}",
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
  dropHint: "Drop files here, or choose below.",
  ocrBadge: "OCR",
  emptyCardHint: "Add a document for OCR",
  reorderHint: "Drag to reorder",
  previewStub: "Preview",
  enumOptionLabels: {
    card: "Card",
    list: "List",
    auto: "Auto",
    zh: "Chinese",
    en: "English",
    "id-card": "ID card",
    a4: "A4",
  },
}

export const jsonFormsNuxtUiZh: JsonFormsNuxtUiMessages = {
  maxFiles: "最多文件",
  remove: "移除",
  uploadStubHint: "上传为本地占位。选中的文件名保存为本地文件引用。",
  addItem: "添加一项",
  removeItem: "移除该项",
  itemLabel: "第 {index} 项",
  unsupportedControl: "不支持的控件：{path}",
  noticeKeptOne: "maxUploads 变更后保留了前 {count} 个文件引用。",
  noticeKeptMany: "maxUploads 变更后保留了前 {count} 个文件引用。",
  noticeLimitOne: "此字段最多接受 {count} 个文件。",
  noticeLimitMany: "此字段最多接受 {count} 个文件。",
  noticeExceededOne:
    "已添加 {added} 个；另有 {rejected} 个文件超出 maxUploads {max}。",
  noticeExceededMany:
    "已添加 {added} 个；另有 {rejected} 个文件超出 maxUploads {max}。",
  dropHint: "拖拽文件到此处，或在下方选择。",
  ocrBadge: "OCR",
  emptyCardHint: "添加证件/文档以供 OCR",
  reorderHint: "拖拽可排序",
  previewStub: "预览",
  enumOptionLabels: {
    card: "卡片",
    list: "列表",
    auto: "自动",
    zh: "中文",
    en: "英文",
    "id-card": "证件卡",
    a4: "A4",
  },
}

const catalogs: Record<JsonFormsNuxtUiLocale, JsonFormsNuxtUiMessages> = {
  en: jsonFormsNuxtUiEn,
  zh: jsonFormsNuxtUiZh,
}

const locale = ref<JsonFormsNuxtUiLocale>("en")

/** Active renderer locale. Defaults to English. */
export const jsonFormsNuxtUiLocale = computed(() => locale.value)

/** Strings for the active renderer locale. */
export const jsonFormsNuxtUiMessages = computed(
  () => catalogs[locale.value],
)

/** Exact match on `en` / `zh`. Unknown values fall back to English. */
export function setJsonFormsNuxtUiLocale(
  value: string | null | undefined,
): void {
  locale.value = value === "zh" ? "zh" : "en"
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

/**
 * Prefer locale catalog labels for known consts; otherwise keep schema title.
 */
export function resolveEnumOptionLabel(
  value: string | number | boolean,
  title: string,
): string {
  const key = String(value)
  const mapped = jsonFormsNuxtUiMessages.value.enumOptionLabels[key]
  return mapped ?? title
}
