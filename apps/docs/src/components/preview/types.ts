import type { DesignerDocument, PanelNode } from "@jsonforms-studio/core"

export type PreviewFramework = "vue" | "react" | "solid"
export type PreviewUiLibrary = "vanilla" | "vuetify" | "material"

export type PreviewTargetId =
  | "vue-vanilla"
  | "vue-vuetify"
  | "react-vanilla"
  | "react-material"
  | "solid-vanilla"

export type PreviewTarget = {
  id: PreviewTargetId
  framework: PreviewFramework
  uiLibrary: PreviewUiLibrary
  label: string
}

export type JsonFormsPreviewProps = {
  schema: Record<string, unknown>
  uischema: Record<string, unknown>
  data: Record<string, unknown>
  onChange?: (data: Record<string, unknown>) => void
}

export type PreviewMountHandle = {
  update: (props: JsonFormsPreviewProps) => void
  destroy: () => void
}

export type PreviewMountFn = (
  el: HTMLElement,
  props: JsonFormsPreviewProps,
) => PreviewMountHandle

export type PreviewSlotProps = {
  doc: DesignerDocument
  panel: PanelNode | undefined
  stepLabel?: string
}

export const PREVIEW_TARGETS: readonly PreviewTarget[] = Object.freeze([
  {
    id: "vue-vanilla",
    framework: "vue",
    uiLibrary: "vanilla",
    label: "Vue · Vanilla",
  },
  {
    id: "vue-vuetify",
    framework: "vue",
    uiLibrary: "vuetify",
    label: "Vue · Vuetify",
  },
  {
    id: "react-vanilla",
    framework: "react",
    uiLibrary: "vanilla",
    label: "React · Vanilla",
  },
  {
    id: "react-material",
    framework: "react",
    uiLibrary: "material",
    label: "React · Material",
  },
  {
    id: "solid-vanilla",
    framework: "solid",
    uiLibrary: "vanilla",
    label: "Solid · Vanilla",
  },
])

export function frameworks(): PreviewFramework[] {
  return ["vue", "react", "solid"]
}

export function uiLibrariesFor(framework: PreviewFramework): PreviewUiLibrary[] {
  return PREVIEW_TARGETS.filter((t) => t.framework === framework).map(
    (t) => t.uiLibrary,
  )
}

export function defaultUiLibrary(framework: PreviewFramework): PreviewUiLibrary {
  return framework === "react" ? "vanilla" : "vanilla"
}

export function resolvePreviewTargetId(
  framework: PreviewFramework,
  uiLibrary: PreviewUiLibrary,
): PreviewTargetId | null {
  return (
    PREVIEW_TARGETS.find(
      (t) => t.framework === framework && t.uiLibrary === uiLibrary,
    )?.id ?? null
  )
}

export function frameworkLabel(framework: PreviewFramework): string {
  switch (framework) {
    case "vue":
      return "Vue"
    case "react":
      return "React"
    case "solid":
      return "Solid"
  }
}

export function uiLibraryLabel(uiLibrary: PreviewUiLibrary): string {
  switch (uiLibrary) {
    case "vanilla":
      return "Vanilla"
    case "vuetify":
      return "Vuetify"
    case "material":
      return "Material"
  }
}
