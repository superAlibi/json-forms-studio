import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  type WritableComputedRef,
} from "vue"
import {
  addStep,
  applyDrop,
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
  evaluateScopePlacement,
  isStepEmpty,
  removeNode,
  removeStep,
  resolveMessages,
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
  updateStep,
  type ContainerPatch,
  type ContainerSlotProps,
  type ControlPatch,
  type DesignAreaSlotProps,
  type DesignerDocument,
  type DesignerRenderSlot,
  type DesignerRendererEntry,
  type DragPayload,
  type DropTarget,
  type InspectorSlotProps,
  type MessageOverrides,
  type OptionsSlotProps,
  type PaletteSlotProps,
  type PropertySlotProps,
  type ScopePolicy,
  type SelectionPath,
  type StepPatch,
  type Translation,
} from "@jsonforms-studio/core"
import type { Component } from "vue"
import { provideTranslation } from "./i18n"
import { useDesignerToast } from "./toast"

export type UseDesignerShellOptions = {
  /** Optional defineRender entries; higher rank overrides default panes. */
  renderers?: DesignerRendererEntry<Component>[]
  /**
   * Optional controlled document. When set, host owns schema import/export /
   * sample loading in the app shell.
   */
  document?: DesignerDocument
  locale?: string
  messages?: MessageOverrides
  /** Emit for controlled `v-model:document`. */
  onUpdateDocument?: (doc: DesignerDocument) => void
  /**
   * Confirm destructive non-empty step removal.
   * Default: `window.confirm`.
   */
  confirm?: (message: string) => boolean
}

export type DesignerTabItem = {
  label: string
  value: string
  icon?: string
}

export type UseDesignerShellResult = {
  t: ComputedRef<Translation>
  doc: WritableComputedRef<DesignerDocument>
  selection: Ref<SelectionPath | null>
  stepEditOpen: Ref<boolean>
  tabs: ComputedRef<DesignerTabItem[]>
  activeStepId: ComputedRef<string>
  setActiveStepId: (id: string) => void
  activeStep: ComputedRef<DesignerDocument["steps"][number] | undefined>
  orientation: ComputedRef<"VerticalLayout" | "HorizontalLayout">
  propertyTree: ComputedRef<ReturnType<typeof buildPropertyTree>>
  hasSchema: ComputedRef<boolean>
  usedScopeCounts: ComputedRef<Map<string, number>>
  paletteRenderer: ComputedRef<Component | null>
  /** Nested under default palette only. */
  containerRenderer: ComputedRef<Component | null>
  /** Nested under default palette only. */
  propertyRenderer: ComputedRef<Component | null>
  designAreaRenderer: ComputedRef<Component | null>
  inspectorRenderer: ComputedRef<Component | null>
  /** Nested under default inspector only (basic/general group). */
  generalRenderer: ComputedRef<Component | null>
  /** Nested Advanced options override (inside default inspector). */
  optionsRenderer: ComputedRef<Component | null>
  /** Nested rule group override (inside default inspector). */
  ruleRenderer: ComputedRef<Component | null>
  paletteSlotProps: ComputedRef<PaletteSlotProps>
  containerSlotProps: ComputedRef<ContainerSlotProps>
  propertySlotProps: ComputedRef<PropertySlotProps>
  designAreaSlotProps: ComputedRef<DesignAreaSlotProps>
  inspectorSlotProps: ComputedRef<InspectorSlotProps>
  /**
   * Options slot props including `propsSchema` from the matched defineRender
   * entry (business propsToSchema export).
   */
  optionsSlotProps: ComputedRef<OptionsSlotProps>
  onAddStep: () => void
  onRemoveActiveStep: () => void
  onEditActiveStep: () => void
  onSaveStepMeta: (patch: StepPatch) => void
  toggleOrientation: () => void
  onCanvasDrop: (payload: DragPayload, target: DropTarget) => void
  onCanvasReject: (message: string) => void
  onRemoveNode: (path: string) => void
  onSelectNode: (path: string) => void
  onSelectPanel: () => void
  onUpdateControl: (path: string, patch: ControlPatch) => void
  onUpdateContainer: (path: string, patch: ContainerPatch) => void
  onSetOrientation: (value: "VerticalLayout" | "HorizontalLayout") => void
}

/**
 * Headless designer controller: document/selection state, defineRender dispatch,
 * and chrome actions. UI skins bind this API to their components.
 *
 * Pass a getter so prop changes stay reactive:
 * `useDesignerShell(() => ({ document: props.document, ... }))`
 */
export function useDesignerShell(
  optionsSource: MaybeRefOrGetter<UseDesignerShellOptions> = {},
): UseDesignerShellResult {
  const toast = useDesignerToast()
  const opts = () => toValue(optionsSource)

  const t = provideTranslation(() => {
    const o = opts()
    return resolveMessages({ locale: o.locale, messages: o.messages })
  })

  const localDoc = ref<DesignerDocument>(createEmptyDocument())
  const selection = ref<SelectionPath | null>(null)
  const stepEditOpen = ref(false)

  const isControlled = computed(() => opts().document !== undefined)

  const doc = computed({
    get: (): DesignerDocument =>
      isControlled.value
        ? (opts().document as DesignerDocument)
        : localDoc.value,
    set: (next: DesignerDocument) => {
      if (isControlled.value) opts().onUpdateDocument?.(next)
      else localDoc.value = next
    },
  })

  const tabs = computed(() =>
    doc.value.steps.map((step) => ({
      label: stepDisplayTitle(step),
      value: step.id,
      ...(step.icon ? { icon: step.icon } : {}),
    })),
  )

  const activeStepId = computed(
    () => doc.value.activeStepId ?? doc.value.steps[0]?.id ?? "",
  )

  function setActiveStepId(id: string) {
    const result = setActiveStep(doc.value, id)
    doc.value = result.doc
    selection.value = null
  }

  const activeStep = computed(() =>
    doc.value.steps.find((s) => s.id === activeStepId.value),
  )

  const orientation = computed(
    () => activeStep.value?.panel.type ?? "VerticalLayout",
  )

  const propertyTree = computed(() => buildPropertyTree(doc.value.jsonSchema))
  const hasSchema = computed(() => schemaHasProperties(doc.value.jsonSchema))
  const usedScopeCounts = computed(() => countScopeUsage(doc.value))
  const scopePolicy: ScopePolicy = "warn"

  const renderers = computed(() => opts().renderers ?? [])

  function selectionCtxBase() {
    const full = buildSelectionRenderContext(
      "inspector",
      doc.value,
      selection.value,
    )
    return {
      selection: full.selection,
      uiSchema: full.uiSchema,
      jsonSchema: full.jsonSchema,
    }
  }

  function selectionRenderCtx(slot: DesignerRenderSlot) {
    return buildSelectionRenderContext(slot, doc.value, selection.value)
  }

  const paletteTree = computed(() =>
    resolvePanelSlotRenderers(renderers.value, "palette", selectionCtxBase()),
  )
  const inspectorTree = computed(() =>
    resolvePanelSlotRenderers(
      renderers.value,
      "inspector",
      selectionCtxBase(),
    ),
  )

  const paletteRenderer = computed(
    () => paletteTree.value.parent?.renderer ?? null,
  )
  const containerRenderer = computed(
    () => paletteTree.value.children.container?.renderer ?? null,
  )
  const propertyRenderer = computed(
    () => paletteTree.value.children.property?.renderer ?? null,
  )
  const designAreaRenderer = computed(
    () =>
      dispatchRenderer(renderers.value, selectionRenderCtx("designArea"))
        ?.renderer ?? null,
  )
  const inspectorRenderer = computed(
    () => inspectorTree.value.parent?.renderer ?? null,
  )
  const generalRenderer = computed(
    () => inspectorTree.value.children.general?.renderer ?? null,
  )
  const optionsEntry = computed(
    () => inspectorTree.value.children.options,
  )
  const optionsRenderer = computed(
    () => optionsEntry.value?.renderer ?? null,
  )
  const ruleRenderer = computed(
    () => inspectorTree.value.children.rule?.renderer ?? null,
  )

  const paletteSlotProps = computed((): PaletteSlotProps => ({
    propertyTree: propertyTree.value,
    hasSchema: hasSchema.value,
    usedScopeCounts: usedScopeCounts.value,
    jsonSchema: doc.value.jsonSchema,
    containers: DEFAULT_PALETTE_CONTAINERS,
    dnd: DEFAULT_PALETTE_DND_GUIDE,
  }))

  const containerSlotProps = computed((): ContainerSlotProps => ({
    containers: DEFAULT_PALETTE_CONTAINERS,
    dnd: DEFAULT_PALETTE_DND_GUIDE,
  }))

  const propertySlotProps = computed((): PropertySlotProps => ({
    propertyTree: propertyTree.value,
    hasSchema: hasSchema.value,
    usedScopeCounts: usedScopeCounts.value,
    jsonSchema: doc.value.jsonSchema,
    dnd: DEFAULT_PALETTE_DND_GUIDE,
  }))

  const designAreaSlotProps = computed((): DesignAreaSlotProps => ({
    doc: doc.value,
    panel: activeStep.value?.panel,
    selection: selection.value,
    stepLabel: activeStep.value
      ? stepDisplayTitle(activeStep.value)
      : undefined,
    orientation: orientation.value,
    onDrop: onCanvasDrop,
    onSelect: (path: SelectionPath | null) => {
      selection.value = path
    },
    onRemove: onRemoveNode,
    onReject: onCanvasReject,
    onSelectPanel,
    onToggleOrientation: toggleOrientation,
  }))

  const inspectorSlotProps = computed((): InspectorSlotProps => ({
    doc: doc.value,
    selection: selection.value,
    uiSchema: resolveSelectedUiSchema(doc.value, selection.value),
    jsonSchema: resolveSelectedJsonSchema(doc.value, selection.value),
    selectionHierarchy: buildSelectionHierarchy(doc.value, selection.value),
    selectionType: selectionTypeOf(doc.value, selection.value),
    availablePropertiesSchema: buildAvailablePropertiesSchema(
      doc.value,
      selection.value,
    ),
    onSelectPanel,
    onUpdateControl,
    onUpdateContainer,
    onSetOrientation,
    onRemove: onRemoveNode,
  }))

  /** Selection props + business propsSchema from the matched options entry. */
  const optionsSlotProps = computed((): OptionsSlotProps => ({
    ...inspectorSlotProps.value,
    propsSchema: optionsEntry.value?.propsSchema ?? null,
  }))

  watch(
    doc,
    () => {
      selection.value = coerceSelection(doc.value, selection.value)
    },
    { deep: true },
  )

  function applyResult(
    result: {
      doc: DesignerDocument
      issues: { code: string; message: string }[]
    },
    applyOpts?: { success?: string; selectPath?: SelectionPath | null },
  ) {
    if (result.issues.length > 0) {
      const blocking = result.issues.filter((i) =>
        [
          "NESTING_TOO_DEEP",
          "LAST_STEP",
          "STEP_NOT_EMPTY",
          "INVALID_DOCUMENT",
        ].includes(i.code),
      )
      if (blocking.length > 0 && result.doc === doc.value) {
        toast.add({
          title: "Not allowed",
          description: blocking[0]?.message,
          color: "error",
        })
        return
      }
      const depthWarning = result.issues.find(
        (i) => i.code === "NESTING_DEPTH_WARNING",
      )
      if (depthWarning && result.doc !== doc.value) {
        toast.add({
          title: "Deep nesting",
          description: depthWarning.message,
          color: "warning",
        })
      }
    }
    doc.value = result.doc
    if (applyOpts && "selectPath" in applyOpts) {
      selection.value = applyOpts.selectPath ?? null
    } else {
      selection.value = coerceSelection(doc.value, selection.value)
    }
    if (applyOpts?.success) {
      toast.add({ title: applyOpts.success, color: "success" })
    }
  }

  function onAddStep() {
    applyResult(addStep(doc.value), { selectPath: null })
  }

  function onRemoveActiveStep() {
    if (!activeStepId.value || !activeStep.value) return
    const name = stepDisplayTitle(activeStep.value)
    const confirmFn =
      opts().confirm ??
      ((message: string) =>
        typeof window !== "undefined" ? window.confirm(message) : false)
    if (!isStepEmpty(activeStep.value)) {
      const ok = confirmFn(`Delete step "${name}" and its panel contents?`)
      if (!ok) return
      applyResult(removeStep(doc.value, activeStepId.value, { force: true }), {
        selectPath: null,
      })
      return
    }
    applyResult(removeStep(doc.value, activeStepId.value, { force: true }), {
      selectPath: null,
    })
  }

  function onEditActiveStep() {
    if (!activeStep.value) return
    stepEditOpen.value = true
  }

  function onSaveStepMeta(patch: StepPatch) {
    if (!activeStep.value) return
    applyResult(updateStep(doc.value, activeStep.value.id, patch), {
      success: "Step updated",
    })
  }

  function toggleOrientation() {
    const next =
      orientation.value === "VerticalLayout"
        ? "HorizontalLayout"
        : "VerticalLayout"
    applyResult(setPanelOrientation(doc.value, next))
    if (!selection.value) selection.value = "panel"
  }

  function onCanvasDrop(payload: DragPayload, target: DropTarget) {
    if (payload.kind === "palette-property") {
      const placement = evaluateScopePlacement(
        doc.value,
        payload.scope,
        scopePolicy,
      )
      if (!placement.ok) {
        toast.add({
          title: "Scope already used",
          description: placement.issue?.message,
          color: "error",
        })
        return
      }
      if (placement.issue?.code === "SCOPE_ALREADY_USED") {
        toast.add({
          title: "Property already placed",
          description: placement.issue.message,
          color: "warning",
        })
      }
    }
    applyResult(applyDrop(doc.value, payload, target))
  }

  function onCanvasReject(message: string) {
    toast.add({ title: "Drop rejected", description: message, color: "error" })
  }

  function onRemoveNode(path: string) {
    const result = removeNode(doc.value, path)
    if (result.issues.length > 0 && result.doc === doc.value) {
      applyResult(result)
      return
    }
    applyResult(result, {
      selectPath: null,
      success: "Removed from panel",
    })
  }

  function isEditableTarget(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      target.isContentEditable
    )
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== "Delete" && event.key !== "Backspace") return
    if (isEditableTarget(event.target)) return
    const path = selection.value
    if (!path || path === "panel") return
    event.preventDefault()
    onRemoveNode(path)
  }

  onMounted(() => {
    window.addEventListener("keydown", onKeydown)
  })
  onUnmounted(() => {
    window.removeEventListener("keydown", onKeydown)
  })

  function onSelectNode(path: string) {
    selection.value = path
  }

  function onSelectPanel() {
    selection.value = "panel"
  }

  function onUpdateControl(path: string, patch: ControlPatch) {
    applyResult(updateControl(doc.value, path, patch), { selectPath: path })
  }

  function onUpdateContainer(path: string, patch: ContainerPatch) {
    applyResult(updateContainer(doc.value, path, patch), { selectPath: path })
  }

  function onSetOrientation(value: "VerticalLayout" | "HorizontalLayout") {
    applyResult(setPanelOrientation(doc.value, value), { selectPath: "panel" })
  }

  return {
    t,
    doc,
    selection,
    stepEditOpen,
    tabs,
    activeStepId,
    setActiveStepId,
    activeStep,
    orientation,
    propertyTree,
    hasSchema,
    usedScopeCounts,
    paletteRenderer,
    containerRenderer,
    propertyRenderer,
    designAreaRenderer,
    inspectorRenderer,
    generalRenderer,
    optionsRenderer,
    ruleRenderer,
    paletteSlotProps,
    containerSlotProps,
    propertySlotProps,
    designAreaSlotProps,
    inspectorSlotProps,
    optionsSlotProps,
    onAddStep,
    onRemoveActiveStep,
    onEditActiveStep,
    onSaveStepMeta,
    toggleOrientation,
    onCanvasDrop,
    onCanvasReject,
    onRemoveNode,
    onSelectNode,
    onSelectPanel,
    onUpdateControl,
    onUpdateContainer,
    onSetOrientation,
  }
}
