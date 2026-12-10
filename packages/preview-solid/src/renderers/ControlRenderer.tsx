import type { ControlElement, JsonSchema } from "@jsonforms/core"
import { getAtPath, useSolidJsonForms } from "../context"

type Props = {
  control: ControlElement
  schema: JsonSchema | undefined
  path: string
}

export function ControlRenderer(props: Props) {
  const ctx = useSolidJsonForms()
  const label =
    props.control.label === false
      ? ""
      : typeof props.control.label === "string" && props.control.label
        ? props.control.label
        : props.path.split(".").filter(Boolean).pop() || "Field"

  const value = () => getAtPath(ctx.data(), props.path)
  const type = () => props.schema?.type
  const enums = () =>
    Array.isArray(props.schema?.enum) ? props.schema!.enum! : null

  return (
    <div class="jfs-control" data-testid="solid-control">
      {label ? <label>{label}</label> : null}
      {enums() ? (
        <select
          value={String(value() ?? "")}
          onChange={(e) => ctx.updateAt(props.path, e.currentTarget.value)}
        >
          <option value="" />
          {enums()!.map((opt) => (
            <option value={String(opt)}>{String(opt)}</option>
          ))}
        </select>
      ) : type() === "boolean" ? (
        <input
          type="checkbox"
          checked={Boolean(value())}
          onChange={(e) => ctx.updateAt(props.path, e.currentTarget.checked)}
        />
      ) : type() === "integer" || type() === "number" ? (
        <input
          type="number"
          value={value() == null ? "" : String(value())}
          onInput={(e) => {
            const raw = e.currentTarget.value
            if (raw === "") {
              ctx.updateAt(props.path, undefined)
              return
            }
            const num =
              type() === "integer" ? Number.parseInt(raw, 10) : Number(raw)
            ctx.updateAt(props.path, Number.isNaN(num) ? raw : num)
          }}
        />
      ) : props.schema?.format === "date" ? (
        <input
          type="date"
          value={String(value() ?? "")}
          onInput={(e) => ctx.updateAt(props.path, e.currentTarget.value)}
        />
      ) : props.schema &&
        (props.schema.maxLength ?? 0) > 80 ? (
        <textarea
          rows={3}
          value={String(value() ?? "")}
          onInput={(e) => ctx.updateAt(props.path, e.currentTarget.value)}
        />
      ) : (
        <input
          type="text"
          value={String(value() ?? "")}
          onInput={(e) => ctx.updateAt(props.path, e.currentTarget.value)}
        />
      )}
    </div>
  )
}
