import { createMemo } from "solid-js"
import type { JsonSchema, UISchemaElement } from "@jsonforms/core"
import {
  SolidJsonFormsContext,
  setAtPath,
  type SolidJsonFormsContextValue,
} from "./context"
import { Dispatch } from "./Dispatch"

type Props = {
  schema: Record<string, unknown>
  uischema: Record<string, unknown>
  data: Record<string, unknown>
  onChange?: (data: Record<string, unknown>) => void
  setData: (data: Record<string, unknown>) => void
}

export function SolidPreviewForm(props: Props) {
  const schema = createMemo(() => props.schema as JsonSchema)
  const uischema = createMemo(
    () => props.uischema as unknown as UISchemaElement,
  )
  const data = createMemo(() => props.data)

  const value: SolidJsonFormsContextValue = {
    schema,
    uischema,
    data,
    setData: (next) => {
      props.setData(next)
      props.onChange?.(next)
    },
    updateAt: (path, nextValue) => {
      const next = setAtPath(props.data, path, nextValue)
      props.setData(next)
      props.onChange?.(next)
    },
  }

  return (
    <SolidJsonFormsContext.Provider value={value}>
      <div class="jfs-preview-solid-vanilla" data-testid="solid-form-preview">
        <Dispatch uischema={uischema()} />
      </div>
    </SolidJsonFormsContext.Provider>
  )
}
