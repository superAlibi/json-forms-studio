/** @jsxImportSource react */
import { useMemo, useState, type ComponentType } from "react"
import {
  addStep,
  buildAvailablePropertiesSchema,
  buildPropertyTree,
  buildSelectionHierarchy,
  buildSelectionRenderContext,
  coerceSelection,
  countScopeUsage,
  createEmptyDocument,
  DEFAULT_PALETTE_CONTAINERS,
  DEFAULT_PALETTE_DND_GUIDE,
  dispatchRenderer,
  removeNode,
  removeStep,
  resolvePanelSlotRenderers,
  resolveSelectedJsonSchema,
  resolveSelectedUiSchema,
  schemaHasProperties,
  selectionTypeOf,
  setActiveStep,
  setPanelOrientation,
  stepDisplayTitle,
  updateContainer,
  updateControl,
  type ContainerPatch,
  type ContainerSlotProps,
  type ControlPatch,
  type DesignerDocument,
  type DesignerRendererEntry,
  type DesignAreaSlotProps,
  type InspectorSlotProps,
  type MessageOverrides,
  type OptionsSlotProps,
  type PaletteSlotProps,
  type PropertySlotProps,
  type SelectionPath,
} from "@jsonforms-studio/core"
import { I18nProvider, useTranslation } from "./i18n"
import { PropertyPalette } from "./PropertyPalette"
import { PanelCanvas } from "./PanelCanvas"
import { InspectorPanel } from "./InspectorPanel"

export type DesignerShellProps = {
  renderers?: DesignerRendererEntry<ComponentType<any>>[]
  /**
   * Optional controlled document. When set with `onDocumentChange`, host owns
   * sample/import/export in the app shell outside this component.
   */
  document?: DesignerDocument
  onDocumentChange?: (doc: DesignerDocument) => void
  /** Locale code (`en` / `zh` / registered). Exact match; defaults to English. */
  locale?: string
  /** Partial catalog overlay merged on top of the resolved locale. */
  messages?: MessageOverrides
}

function DesignerShellInner(props: {
  renderers?: DesignerRendererEntry<ComponentType<any>>[]
  document?: DesignerDocument
  onDocumentChange?: (doc: DesignerDocument) => void
}) {
  const t = useTranslation()
  const renderers = props.renderers ?? []
  const controlled = props.document !== undefined
  const [localDoc, setLocalDoc] = useState<DesignerDocument>(() =>
    createEmptyDocument(),
  )
  const [selection, setSelection] = useState<SelectionPath | null>(null)

  const doc = controlled ? (props.document as DesignerDocument) : localDoc

  function applyDoc(next: DesignerDocument, nextSelection?: SelectionPath | null) {
    if (controlled) props.onDocumentChange?.(next)
    else setLocalDoc(next)
    setSelection(
      nextSelection === undefined
        ? coerceSelection(next, selection)
        : nextSelection,
    )
  }

  const activeStepId = doc.activeStepId ?? doc.steps[0]?.id ?? ""
  const activeStep = doc.steps.find((s) => s.id === activeStepId)
  const orientation = activeStep?.panel.type ?? "VerticalLayout"
  const propertyTree = useMemo(
    () => buildPropertyTree(doc.jsonSchema),
    [doc.jsonSchema],
  )
  const hasSchema = schemaHasProperties(doc.jsonSchema)
  const usedScopeCounts = useMemo(() => countScopeUsage(doc), [doc])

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
    uiSchema: resolveSelectedUiSchema(doc, selection),
    jsonSchema: resolveSelectedJsonSchema(doc, selection),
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

  const selectionCtx = {
    selection,
    uiSchema: inspectorProps.uiSchema,
    jsonSchema: inspectorProps.jsonSchema,
  }

  const paletteTree = resolvePanelSlotRenderers(renderers, "palette", selectionCtx)
  const inspectorTree = resolvePanelSlotRenderers(
    renderers,
    "inspector",
    selectionCtx,
  )

  const containerRenderer = paletteTree.children.container?.renderer as
    | ComponentType<ContainerSlotProps>
    | undefined
  const propertyRenderer = paletteTree.children.property?.renderer as
    | ComponentType<PropertySlotProps>
    | undefined
  const generalRenderer = inspectorTree.children.general?.renderer as
    | ComponentType<InspectorSlotProps>
    | undefined
  const optionsEntry = inspectorTree.children.options
  const optionsRenderer = optionsEntry?.renderer as
    | ComponentType<OptionsSlotProps>
    | undefined
  const ruleRenderer = inspectorTree.children.rule?.renderer as
    | ComponentType<InspectorSlotProps>
    | undefined
  const optionsSlotProps = {
    ...inspectorProps,
    propsSchema: optionsEntry?.propsSchema ?? null,
  }

  const containerSlotProps: ContainerSlotProps = {
    containers: DEFAULT_PALETTE_CONTAINERS,
    dnd: DEFAULT_PALETTE_DND_GUIDE,
  }
  const propertySlotProps: PropertySlotProps = {
    propertyTree,
    hasSchema,
    usedScopeCounts,
    jsonSchema: doc.jsonSchema,
    dnd: DEFAULT_PALETTE_DND_GUIDE,
  }

  const useDefaultPalette = paletteTree.parentIsDefault
  const Palette = (paletteTree.parent?.renderer as
    | ComponentType<PaletteSlotProps>
    | undefined) ?? PropertyPalette
  const DesignArea =
    (dispatchRenderer(
      renderers,
      buildSelectionRenderContext("designArea", doc, selection),
    )?.renderer as ComponentType<DesignAreaSlotProps> | undefined) ?? PanelCanvas
  const Inspector = (inspectorTree.parent?.renderer as
    | ComponentType<InspectorSlotProps>
    | undefined) ?? InspectorPanel
  const useDefaultInspector = inspectorTree.parentIsDefault

  return (
    <div className="jfs-react-shell" data-testid="react-designer-shell">
      <div className="jfs-react-shell__body">
        {useDefaultPalette ? (
          <PropertyPalette
            {...paletteProps}
            containerRenderer={containerRenderer}
            propertyRenderer={propertyRenderer}
            containerSlotProps={containerSlotProps}
            propertySlotProps={propertySlotProps}
          />
        ) : (
          <Palette {...paletteProps} />
        )}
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
        {useDefaultInspector ? (
          <InspectorPanel
            {...inspectorProps}
            generalRenderer={generalRenderer}
            optionsRenderer={optionsRenderer}
            ruleRenderer={ruleRenderer}
            optionsSlotProps={optionsSlotProps}
          />
        ) : (
          <Inspector {...inspectorProps} />
        )}
      </div>
    </div>
  )
}

export function DesignerShell(props: DesignerShellProps) {
  return (
    <I18nProvider locale={props.locale} messages={props.messages}>
      <DesignerShellInner
        renderers={props.renderers}
        document={props.document}
        onDocumentChange={props.onDocumentChange}
      />
    </I18nProvider>
  )
}
