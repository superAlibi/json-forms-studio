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

/** Props shared by all preview mount adapters. */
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
