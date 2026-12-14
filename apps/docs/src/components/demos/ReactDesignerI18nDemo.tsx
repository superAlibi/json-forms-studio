/** @jsxImportSource react */
import { useMemo, useState } from "react"
import type { MessageOverrides } from "@jsonforms-studio/core"
import ReactDemoHost from "./ReactDemoHost"

/** Concrete host case: switch DesignerShell locale (+ optional messages overlay). */
export default function ReactDesignerI18nDemo() {
  const [locale, setLocale] = useState<"en" | "zh">("en")
  const [useOverlay, setUseOverlay] = useState(true)

  const messages = useMemo((): MessageOverrides | undefined => {
    if (!useOverlay) return undefined
    return locale === "zh"
      ? {
          inspectorTitle: "属性面板（演示覆盖）",
          groupOptionsTitle: "高级选项（演示）",
        }
      : {
          inspectorTitle: "Inspector (demo overlay)",
          groupOptionsTitle: "Advanced options (demo)",
        }
  }, [locale, useOverlay])

  return (
    <div className="jfs-i18n-demo" data-testid="react-i18n-demo">
      <section className="jfs-i18n-demo__bar" aria-label="Locale controls">
        <div className="jfs-i18n-demo__copy">
          <h2>Designer i18n</h2>
          <p>
            Host passes <code>locale</code> and optional <code>messages</code> into{" "}
            <code>DesignerShell</code>. Click <strong>Sample schema</strong>, select a
            control, open Advanced options — short labels, localized chrome.
          </p>
        </div>
        <div className="jfs-i18n-demo__controls">
          <div
            className="jfs-i18n-demo__segment"
            role="group"
            aria-label="Locale"
            data-testid="i18n-locale-switch"
          >
            <button
              type="button"
              data-active={locale === "en" ? "true" : "false"}
              data-testid="i18n-locale-en"
              onClick={() => setLocale("en")}
            >
              English
            </button>
            <button
              type="button"
              data-active={locale === "zh" ? "true" : "false"}
              data-testid="i18n-locale-zh"
              onClick={() => setLocale("zh")}
            >
              中文
            </button>
          </div>
          <label className="jfs-i18n-demo__check">
            <input
              type="checkbox"
              checked={useOverlay}
              data-testid="i18n-messages-overlay"
              onChange={(e) => setUseOverlay(e.target.checked)}
            />
            Demo <code>messages</code> overlay
          </label>
          <code className="jfs-i18n-demo__active" data-testid="i18n-active-locale">
            locale={locale}
          </code>
        </div>
      </section>
      <div className="jfs-demo-frame jfs-demo-frame--tall jfs-i18n-demo__frame">
        <ReactDemoHost locale={locale} messages={messages} />
      </div>
      <style>{`
        .jfs-i18n-demo {
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 0;
        }
        .jfs-i18n-demo__bar {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.85rem 1.25rem;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #e4e4e7;
          background: #f8fafc;
          flex-shrink: 0;
        }
        .jfs-i18n-demo__copy {
          min-width: 0;
          max-width: 40rem;
        }
        .jfs-i18n-demo__copy h2 {
          margin: 0;
          font-size: 0.95rem;
          font-weight: 700;
        }
        .jfs-i18n-demo__copy p {
          margin: 0.35rem 0 0;
          font-size: 0.8125rem;
          line-height: 1.45;
          color: #52525b;
        }
        .jfs-i18n-demo__copy code {
          font-size: 0.75rem;
        }
        .jfs-i18n-demo__controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.65rem 0.85rem;
        }
        .jfs-i18n-demo__segment {
          display: inline-flex;
          border: 1px solid #d4d4d8;
          border-radius: 0.45rem;
          overflow: hidden;
          background: #fff;
        }
        .jfs-i18n-demo__segment button {
          appearance: none;
          border: 0;
          margin: 0;
          padding: 0.4rem 0.75rem;
          font: inherit;
          font-size: 0.8125rem;
          font-weight: 600;
          background: transparent;
          color: #3f3f46;
          cursor: pointer;
        }
        .jfs-i18n-demo__segment button + button {
          border-left: 1px solid #e4e4e7;
        }
        .jfs-i18n-demo__segment button[data-active="true"] {
          background: #2563eb;
          color: #fff;
        }
        .jfs-i18n-demo__check {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8125rem;
          color: #3f3f46;
          cursor: pointer;
          user-select: none;
        }
        .jfs-i18n-demo__active {
          font-size: 0.75rem;
          padding: 0.2rem 0.45rem;
          border-radius: 0.35rem;
          background: #eef2ff;
          color: #3730a3;
        }
        .jfs-i18n-demo__frame {
          flex: 1;
          min-height: 0;
        }
      `}</style>
    </div>
  )
}
