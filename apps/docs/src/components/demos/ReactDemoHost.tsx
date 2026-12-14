/** @jsxImportSource react */
import { useState, type ComponentType, type ReactNode } from "react"
import {
  addControl,
  createEmptyDocument,
  exportJsonFormsBundle,
  parseDocument,
  serializeDocument,
  setJsonSchema,
  type DesignerDocument,
  type DesignerRendererEntry,
  type JsonSchema,
  type MessageOverrides,
} from "@jsonforms-studio/core"
import { DesignerShell } from "@jsonforms-studio/react-shadcn"
import "@jsonforms-studio/react-shadcn/styles.css"
import { cloneSampleSchema, DEMO_SAMPLE_SCHEMA } from "./sampleSchema"

export type ReactDemoHostProps = {
  renderers?: DesignerRendererEntry<ComponentType<any>>[]
  /** Optional footer region (e.g. nested Preview consumer). */
  footer?: ReactNode
  /** Forwarded to DesignerShell (jse-style host locale). */
  locale?: string
  /** Forwarded to DesignerShell partial catalog overlay. */
  messages?: MessageOverrides
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function ReactDemoHost(props: ReactDemoHostProps) {
  const [doc, setDoc] = useState<DesignerDocument>(() => createEmptyDocument())
  const [importOpen, setImportOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [importMode, setImportMode] = useState<"schema" | "document">("schema")
  const [importText, setImportText] = useState("")
  const [includeCategorization, setIncludeCategorization] = useState(false)
  const [status, setStatus] = useState<string | null>(null)

  function flash(message: string) {
    setStatus(message)
    window.setTimeout(() => setStatus(null), 2200)
  }

  function loadSample() {
    setDoc(setJsonSchema(doc, cloneSampleSchema()).doc)
    flash("Sample schema loaded")
  }

  function openImport(mode: "schema" | "document") {
    setImportMode(mode)
    setImportText(
      mode === "schema"
        ? JSON.stringify(DEMO_SAMPLE_SCHEMA, null, 2)
        : serializeDocument(doc),
    )
    setImportOpen(true)
  }

  function applyImport() {
    if (importMode === "schema") {
      try {
        const schema = JSON.parse(importText) as JsonSchema
        if (!schema || typeof schema !== "object") throw new Error("bad")
        setDoc(setJsonSchema(doc, schema).doc)
        setImportOpen(false)
        flash("Schema imported")
      } catch {
        flash("Invalid schema JSON")
      }
      return
    }
    const parsed = parseDocument(importText)
    if (!parsed.doc) {
      flash(parsed.issues[0]?.message ?? "Import failed")
      return
    }
    setDoc(parsed.doc)
    setImportOpen(false)
    flash("Document imported")
  }

  function exportDocument() {
    downloadText("designer-document.json", serializeDocument(doc))
    setExportOpen(false)
    flash("DesignerDocument exported")
  }

  function exportBundle() {
    const bundle = exportJsonFormsBundle(doc, {
      asCategorization: includeCategorization,
    })
    downloadText("jsonforms-bundle.json", JSON.stringify(bundle, null, 2))
    setExportOpen(false)
    flash("JSON Forms bundle exported")
  }

  function addNameControl() {
    setDoc(addControl(doc, "#/properties/name", { label: "Full name" }).doc)
  }

  return (
    <div className="jfs-demo-host" data-testid="react-demo-host">
      <header className="jfs-demo-host__toolbar" data-testid="demo-app-toolbar">
        <div>
          <p className="jfs-demo-host__meta">Demo app shell</p>
          <p className="jfs-demo-host__title">@jsonforms-studio/react-shadcn</p>
        </div>
        <div className="jfs-demo-host__actions">
          <span className="jfs-demo-host__badge">v1</span>
          <button type="button" onClick={loadSample}>
            Sample schema
          </button>
          <button type="button" onClick={() => openImport("schema")}>
            Import schema
          </button>
          <button type="button" onClick={() => openImport("document")}>
            Import document
          </button>
          <button type="button" onClick={addNameControl}>
            Add name control
          </button>
          <button
            type="button"
            className="jfs-demo-host__primary"
            onClick={() => setExportOpen(true)}
          >
            Export
          </button>
        </div>
      </header>

      {status ? <p className="jfs-demo-host__status">{status}</p> : null}

      <div className="jfs-demo-host__body">
        <DesignerShell
          document={doc}
          onDocumentChange={setDoc}
          renderers={props.renderers}
          locale={props.locale}
          messages={props.messages}
        />
      </div>

      {props.footer}

      {importOpen ? (
        <div className="jfs-demo-host__modal" role="dialog">
          <div className="jfs-demo-host__modal-card">
            <h3>
              {importMode === "schema"
                ? "Import json-schema"
                : "Import DesignerDocument"}
            </h3>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              spellCheck={false}
            />
            <div className="jfs-demo-host__modal-actions">
              <button type="button" onClick={() => setImportOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="jfs-demo-host__primary"
                onClick={applyImport}
              >
                Import
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {exportOpen ? (
        <div className="jfs-demo-host__modal" role="dialog">
          <div className="jfs-demo-host__modal-card">
            <h3>Export</h3>
            <label>
              <input
                type="checkbox"
                checked={includeCategorization}
                onChange={(e) => setIncludeCategorization(e.target.checked)}
              />{" "}
              Include Categorization mapping in Forms bundle
            </label>
            <div className="jfs-demo-host__modal-actions">
              <button
                type="button"
                className="jfs-demo-host__primary"
                onClick={exportDocument}
              >
                Download DesignerDocument
              </button>
              <button type="button" onClick={exportBundle}>
                Download JSON Forms bundle
              </button>
              <button type="button" onClick={() => setExportOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <style>{`
        .jfs-demo-host {
          display: flex;
          flex-direction: column;
          height: 100%;
          min-height: 0;
          font-family: ui-sans-serif, system-ui, sans-serif;
          /* Colors from DemoAppLayout / Nuxt UI --ui-* (follow html.dark). */
        }
        .jfs-demo-host__toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
          padding: 0.65rem 1rem;
          flex-shrink: 0;
        }
        .jfs-demo-host__meta {
          margin: 0;
          font-size: 0.7rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .jfs-demo-host__title {
          margin: 0.1rem 0 0;
          font-size: 0.95rem;
          font-weight: 600;
        }
        .jfs-demo-host__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
          align-items: center;
        }
        .jfs-demo-host__actions button {
          border: 1px solid var(--ui-border-accented, #d4d4d8);
          background: var(--ui-bg, #fff);
          color: var(--ui-text-highlighted, #18181b);
          border-radius: 0.375rem;
          padding: 0.3rem 0.6rem;
          font-size: 0.8125rem;
          cursor: pointer;
        }
        .jfs-demo-host__primary {
          background: var(--ui-primary, #2563eb) !important;
          border-color: var(--ui-primary, #2563eb) !important;
          color: var(--ui-text-inverted, #fff) !important;
        }
        .jfs-demo-host__badge {
          font-size: 0.75rem;
          padding: 0.15rem 0.45rem;
          border-radius: 999px;
          background: color-mix(in oklab, var(--ui-primary, #2563eb) 18%, transparent);
          color: var(--ui-primary, #1d4ed8);
        }
        .jfs-demo-host__status {
          margin: 0;
          padding: 0.35rem 1rem;
          font-size: 0.8125rem;
          background: color-mix(in oklab, var(--ui-success, #10b981) 14%, transparent);
          color: var(--ui-success, #047857);
          border-bottom: 1px solid color-mix(in oklab, var(--ui-success, #10b981) 35%, transparent);
        }
        .jfs-demo-host__body {
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
        }
        .jfs-demo-host__body > * {
          flex: 1;
          min-height: 0;
        }
        .jfs-demo-host__modal {
          position: fixed;
          inset: 0;
          background: color-mix(in oklab, var(--ui-bg-inverted, #18181b) 35%, transparent);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 40;
          padding: 1rem;
        }
        .jfs-demo-host__modal-card {
          width: min(36rem, 100%);
          background: var(--ui-bg, #fff);
          color: var(--ui-text-highlighted, #18181b);
          border: 1px solid var(--ui-border, #e4e4e7);
          border-radius: 0.5rem;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .jfs-demo-host__modal-card textarea {
          width: 100%;
          min-height: 14rem;
          font-family: ui-monospace, monospace;
          font-size: 0.75rem;
          border: 1px solid var(--ui-border-accented, #d4d4d8);
          background: var(--ui-bg, #fff);
          color: var(--ui-text, #3f3f46);
          border-radius: 0.375rem;
          padding: 0.5rem;
        }
        .jfs-demo-host__modal-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          justify-content: flex-end;
        }
        .jfs-demo-host__modal-actions button {
          border: 1px solid var(--ui-border-accented, #d4d4d8);
          background: var(--ui-bg, #fff);
          color: var(--ui-text-highlighted, #18181b);
          border-radius: 0.375rem;
          padding: 0.35rem 0.7rem;
          cursor: pointer;
        }
      `}</style>
    </div>
  )
}
