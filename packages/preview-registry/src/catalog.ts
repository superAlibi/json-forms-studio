import type {
  PreviewFramework,
  PreviewTarget,
  PreviewTargetId,
  PreviewUiLibrary,
} from "./types.js"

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

export const DEFAULT_PREVIEW_TARGET_ID: PreviewTargetId = "vue-vanilla"

const FRAMEWORK_DEFAULT_UI: Record<PreviewFramework, PreviewUiLibrary> = {
  vue: "vanilla",
  react: "vanilla",
  solid: "vanilla",
}

export function getPreviewTarget(id: PreviewTargetId): PreviewTarget {
  const found = PREVIEW_TARGETS.find((t) => t.id === id)
  if (!found) {
    throw new Error(`Unknown preview target: ${id}`)
  }
  return found
}

export function frameworks(): PreviewFramework[] {
  return ["vue", "react", "solid"]
}

export function uiLibrariesFor(framework: PreviewFramework): PreviewUiLibrary[] {
  return PREVIEW_TARGETS.filter((t) => t.framework === framework).map(
    (t) => t.uiLibrary,
  )
}

export function defaultUiLibrary(framework: PreviewFramework): PreviewUiLibrary {
  return FRAMEWORK_DEFAULT_UI[framework]
}

export function resolvePreviewTargetId(
  framework: PreviewFramework,
  uiLibrary: PreviewUiLibrary,
): PreviewTargetId | null {
  const found = PREVIEW_TARGETS.find(
    (t) => t.framework === framework && t.uiLibrary === uiLibrary,
  )
  return found?.id ?? null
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
