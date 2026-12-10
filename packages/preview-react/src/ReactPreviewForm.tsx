import { useMemo } from "react"
import { JsonForms } from "@jsonforms/react"
import type {
  JsonFormsCellRendererRegistryEntry,
  JsonFormsRendererRegistryEntry,
  JsonSchema,
  UISchemaElement,
} from "@jsonforms/core"

type Props = {
  schema: Record<string, unknown>
  uischema: Record<string, unknown>
  data: Record<string, unknown>
  renderers: JsonFormsRendererRegistryEntry[]
  cells?: JsonFormsCellRendererRegistryEntry[]
  onChange?: (data: Record<string, unknown>) => void
}

export function ReactPreviewForm({
  schema,
  uischema,
  data,
  renderers,
  cells,
  onChange,
}: Props) {
  const frozenRenderers = useMemo(() => renderers, [renderers])
  const frozenCells = useMemo(() => cells, [cells])

  return (
    <JsonForms
      schema={schema as JsonSchema}
      uischema={uischema as unknown as UISchemaElement}
      data={data}
      renderers={frozenRenderers}
      cells={frozenCells}
      onChange={({ data: next }) => {
        onChange?.(next as Record<string, unknown>)
      }}
    />
  )
}
