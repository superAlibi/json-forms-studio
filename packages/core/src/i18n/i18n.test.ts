import assert from "node:assert/strict"
import { beforeEach, describe, it } from "node:test"
import {
  createTranslator,
  DEFAULT_LOCALE,
  en,
  listRegisteredLocales,
  registerLocale,
  resolveMessages,
  resetLocaleRegistryForTests,
  zh,
} from "./index.js"

describe("i18n resolve / registerLocale", () => {
  beforeEach(() => {
    resetLocaleRegistryForTests()
  })

  it("defaults to English when config is omitted", () => {
    assert.equal(DEFAULT_LOCALE, "en")
    assert.equal(resolveMessages().appTitle, en.appTitle)
    assert.equal(resolveMessages({}).fieldOptionsReadonly, "readonly")
  })

  it("resolves built-in zh without host registration", () => {
    assert.equal(resolveMessages({ locale: "zh" }).inspectorTitle, zh.inspectorTitle)
    assert.deepEqual(listRegisteredLocales().sort(), ["en", "zh"])
  })

  it("overlays partial messages on the selected locale", () => {
    const catalog = resolveMessages({
      locale: "zh",
      messages: { sampleSchema: "自定义示例" },
    })
    assert.equal(catalog.sampleSchema, "自定义示例")
    assert.equal(catalog.inspectorTitle, zh.inspectorTitle)
  })

  it("falls back to English for unknown locales, then applies overlays", () => {
    const catalog = resolveMessages({
      locale: "fr-UNKNOWN",
      messages: { cancel: "Annuler" },
    })
    assert.equal(catalog.cancel, "Annuler")
    assert.equal(catalog.export, en.export)
  })

  it("registerLocale merges onto English for a new locale", () => {
    registerLocale("ja", {
      sampleSchema: "サンプルスキーマ",
      inspectorTitle: "インスペクター",
    })
    const catalog = resolveMessages({ locale: "ja" })
    assert.equal(catalog.sampleSchema, "サンプルスキーマ")
    assert.equal(catalog.inspectorTitle, "インスペクター")
    assert.equal(catalog.export, en.export)
    assert.ok(listRegisteredLocales().includes("ja"))
  })

  it("createTranslator interpolates {param} tokens", () => {
    const t = createTranslator({ locale: "en" })
    assert.equal(t("usedCount", { count: 3 }), "Used ×3")
    assert.equal(
      t("panelRootMapsTo", { type: "VerticalLayout" }),
      "Panel root maps to JSON Forms VerticalLayout.",
    )
  })
})
