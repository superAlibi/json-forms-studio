/** @jsxImportSource react */
import { useMemo, useState, type ComponentType } from "react"
import {
  addControl,
  addStep,
  buildAvailablePropertiesSchema,
  buildPropertyTree,
  buildSelectionHierarchy,
  coerceSelection,
  countScopeUsage,
  createEmptyDocument,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  dispatchRenderer,
  removeNode,
  removeStep,
  schemaHasProperties,
  selectionTypeOf,
  setActiveStep,
  setJsonSchema,
  setPanelOrientation,
  stepDisplayTitle,
  updateContainer,
  updateControl,
  type ContainerPatch,
  type ControlPatch,
  type DesignerDocument,
  type DesignerRendererEntry,
  type DesignAreaSlotProps,
  type InspectorSlotProps,
  type JsonSchema,
  type MessageOverrides,
  type PaletteSlotProps,
  type SelectionPath,
} from "@jfs/core"
import { I18nProvider, useTranslation } from "./i18n"
import { PropertyPalette } from "./PropertyPalette"
import { PanelCanvas } from "./PanelCanvas"
import { InspectorPanel } from "./InspectorPanel"

const SAMPLE_SCHEMA: JsonSchema = {
  type: "object",
  title: "Person",
  properties: {
    name: { type: "string", title: "Full name" },
    email: { type: "string", title: "Email", format: "email" },
    age: { type: "integer", title: "Age" },
    tags: {
      type: "array",
      title: "Tags",
      items: { type: "string" },
    },
    comments: {
      type: "array",
      title: "Comments",
      items: {
        type: "object",
        properties: {
          message: { type: "string", title: "Message" },
          date: { type: "string", title: "Date", format: "date" },
        },
      },
    },
  },
  required: ["name"],
}

export type DesignerShellProps = {
  renderers?: DesignerRendererEntry<ComponentType<any>>[]
  /** Locale code (`en` / `zh` / registered). Exact match; defaults to English. */
  locale?: string
  /** Partial catalog overlay merged on top of the resolved locale. */
  messages?: MessageOverrides
}

function DesignerShellInner(props: {
  renderers?: DesignerRendererEntry<ComponentType<any>>[]
}) {
  const t = useTranslation()
  const renderers = props.renderers ?? []
  const [doc, setDoc] = useState<DesignerDocument>(() => createEmptyDocument())
  const [selection, setSelection] = useState<SelectionPath | null>(null)

  const activeStepId = doc.activeStepId ?? doc.steps[0]?.id ?? ""
  const activeStep = doc.steps.find((s) => s.id === activeStepId)
  const orientation = activeStep?.panel.type ?? "VerticalLayout"
  const propertyTree = useMemo(
    () => buildPropertyTree(doc.jsonSchema),
    [doc.jsonSchema],
  )
  const hasSchema = schemaHasProperties(doc.jsonSchema)
  const usedScopeCounts = useMemo(() => countScopeUsage(doc), [doc])

  function applyDoc(next: DesignerDocument, nextSelection?: SelectionPath | null) {
    setDoc(next)
    setSelection(
      nextSelection === undefined
        ? coerceSelection(next, selection)
        : nextSelection,
    )
  }

  function loadSample() {
    applyDoc(setJsonSchema(doc, SAMPLE_SCHEMA).doc, null)
  }

  function onAddStep() {
    applyDoc(addStep(doc).doc, null)
  }

  function onRemoveStep() {
    if (!activeStepId || doc.steps.length <= 1) return
    applyDoc(removeStep(doc, activeStepId, { force: true }).doc, null)
  }

  const paletteProps: PaletteSlotProps = {
    propertyTree,
    hasSchema,
    usedScopeCounts,
    jsonSchema: doc.jsonSchema,
    containers: DEFAULT_PALETTE_CONTAINERS,
    dnd: DEFAULT_PALETTE_DND_GUIDE,
  }

  const designAreaProps: DesignAreaSlotProps = {
    doc,
    panel: activeStep?.panel,
    selection,
    stepLabel: activeStep ? stepDisplayTitle(activeStep) : undefined,
    orientation,
    onDrop: () => {
      /* full DnD is Vue-first; React shell focuses defineRender wiring */
    },
    onSelect: setSelection,
    onRemove: (path) => {
      applyDoc(removeNode(doc, path).doc, null)
    },
    onReject: () => undefined,
    onSelectPanel: () => setSelection("panel"),
    onToggleOrientation: () => {
      const next =
        orientation === "VerticalLayout" ? "HorizontalLayout" : "VerticalLayout"
      applyDoc(setPanelOrientation(doc, next).doc, selection ?? "panel")
    },
  }

  const inspectorProps: InspectorSlotProps = {
    doc,
    selection,
    selectionHierarchy: buildSelectionHierarchy(doc, selection),
    selectionType: selectionTypeOf(doc, selection),
    availablePropertiesSchema: buildAvailablePropertiesSchema(doc, selection),
    onSelectPanel: () => setSelection("panel"),
    onUpdateControl: (path: string, patch: ControlPatch) => {
      applyDoc(updateControl(doc, path, patch).doc)
    },
    onUpdateContainer: (path: string, patch: ContainerPatch) => {
      applyDoc(updateContainer(doc, path, patch).doc)
    },
    onSetOrientation: (value) => {
      applyDoc(setPanelOrientation(doc, value).doc, selection ?? "panel")
    },
    onRemove: (path) => {
      applyDoc(removeNode(doc, path).doc, null)
    },
  }

  const Palette =
    (dispatchRenderer(renderers, { slot: "palette" })
      ?.renderer as ComponentType<PaletteSlotProps> | undefined) ?? PropertyPalette
  const DesignArea =
    (dispatchRenderer(renderers, { slot: "designArea" })
      ?.renderer as ComponentType<DesignAreaSlotProps> | undefined) ?? PanelCanvas
  const Inspector =
    (dispatchRenderer(renderers, { slot: "inspector" })
      ?.renderer as ComponentType<InspectorSlotProps> | undefined) ??
    InspectorPanel

  return (
    <div className="jfs-react-shell" data-testid="react-designer-shell">
      <header className="jfs-react-shell__header">
        <div>
          <p className="jfs-react-shell__meta">@jfs/designer-react</p>
          <h1 className="jfs-react-shell__title">{t.appTitle}</h1>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="button" className="jfs-react-primary" onClick={loadSample}>
            {t.sampleSchema}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!activeStep) return
              applyDoc(
                addControl(doc, "#/properties/name", { label: "Full name" }).doc,
              )
            }}
          >
            {t.addNameControl}
          </button>
        </div>
      </header>
      <div className="jfs-react-shell__body">
        <Palette {...paletteProps} />
        <div className="jfs-react-center">
          <div className="jfs-react-steps" data-testid="react-steps">
            {doc.steps.map((step) => (
              <button
                key={step.id}
                type="button"
                data-active={step.id === activeStepId ? "true" : "false"}
                onClick={() => applyDoc(setActiveStep(doc, step.id).doc, null)}
              >
                {stepDisplayTitle(step)}
              </button>
            ))}
            <button type="button" onClick={onAddStep} aria-label={t.addStep}>
              +
            </button>
            <button
              type="button"
              onClick={onRemoveStep}
              disabled={doc.steps.length <= 1}
              aria-label={t.removeStep}
            >
              ×
            </button>
          </div>
          <DesignArea {...designAreaProps} />
        </div>
        <Inspector {...inspectorProps} />
      </div>
    </div>
  )
}

export function DesignerShell(props: DesignerShellProps) {
  return (
    <I18nProvider locale={props.locale} messages={props.messages}>
      <DesignerShellInner renderers={props.renderers} />
    </I18nProvider>
  )
}
