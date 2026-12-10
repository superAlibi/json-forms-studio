/** @jsxImportSource solid-js */
// @ts-nocheck — Solid JSX is transformed by vite-plugin-solid; vue-tsc JSX types conflict.
import {
  createAjv,
  type ControlElement,
  type JsonSchema,
  type UISchemaElement,
} from "@jsonforms/core"
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
} from "solid-js"
import type { JsonFormsPreviewProps } from "../types"

type Field = {
  path: string
  label: string
  schema: JsonSchema
  controlType: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getByPath(data: Record<string, unknown>, path: string): unknown {
  if (!path) return data
  return path.split(".").reduce<unknown>((acc, key) => {
    if (!isRecord(acc)) return undefined
    return acc[key]
  }, data)
}

function setByPath(
  data: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  if (!path) return isRecord(value) ? value : data
  const parts = path.split(".")
  const next = { ...data }
  let cursor: Record<string, unknown> = next
  for (let i = 0; i < parts.length - 1; i += 1) {
    const key = parts[i]!
    const child = cursor[key]
    const clone = isRecord(child) ? { ...child } : {}
    cursor[key] = clone
    cursor = clone
  }
  cursor[parts[parts.length - 1]!] = value
  return next
}

function propertySchema(root: JsonSchema, path: string): JsonSchema {
  if (!path || !root.properties) return root
  const parts = path.split(".")
  let current: JsonSchema = root
  for (const part of parts) {
    const next = current.properties?.[part] as JsonSchema | undefined
    if (!next) return root
    current = next
  }
  return current
}

function collectFields(
  schema: JsonSchema,
  uischema: UISchemaElement | undefined,
): Field[] {
  if (uischema && (uischema as ControlElement).type === "Control") {
    const control = uischema as ControlElement
    const scope = control.scope ?? ""
    const path = scope.replace(/^#\/properties\//, "").replace(/\//g, ".")
    const propSchema = propertySchema(schema, path)
    return [
      {
        path,
        label:
          (typeof control.label === "string" ? control.label : undefined) ??
          (typeof propSchema.title === "string" ? propSchema.title : undefined) ??
          (path || "value"),
        schema: propSchema,
        controlType: String(propSchema.type ?? "string"),
      },
    ]
  }

  const elements =
    uischema && "elements" in uischema && Array.isArray(uischema.elements)
      ? (uischema.elements as UISchemaElement[])
      : []
  if (elements.length > 0) {
    return elements.flatMap((el) => collectFields(schema, el))
  }

  if (schema.type === "object" && schema.properties) {
    return Object.entries(schema.properties).map(([key, value]) => ({
      path: key,
      label: (value as JsonSchema).title ?? key,
      schema: value as JsonSchema,
      controlType: String((value as JsonSchema).type ?? "string"),
    }))
  }

  return [
    {
      path: "",
      label: (schema.title as string | undefined) ?? "value",
      schema,
      controlType: String(schema.type ?? "string"),
    },
  ]
}

function FieldInput(props: {
  field: Field
  value: unknown
  onInput: (value: unknown) => void
}) {
  const type = () => props.field.controlType
  return (
    <label class="jfs-pg-solid-field">
      <span class="jfs-pg-solid-label">{props.field.label}</span>
      <Show
        when={type() === "boolean"}
        fallback={
          <Show
            when={type() === "number" || type() === "integer"}
            fallback={
              <input
                type="text"
                value={String(props.value ?? "")}
                onInput={(e) => props.onInput(e.currentTarget.value)}
              />
            }
          >
            <input
              type="number"
              value={
                typeof props.value === "number"
                  ? props.value
                  : Number(props.value ?? 0)
              }
              onInput={(e) => props.onInput(Number(e.currentTarget.value))}
            />
          </Show>
        }
      >
        <input
          type="checkbox"
          checked={Boolean(props.value)}
          onChange={(e) => props.onInput(e.currentTarget.checked)}
        />
      </Show>
    </label>
  )
}

export function SolidVanillaPreview(props: JsonFormsPreviewProps) {
  const [data, setData] = createSignal(props.data)
  const ajv = createAjv()

  createEffect(() => {
    setData(props.data)
  })

  const fields = createMemo(() =>
    collectFields(
      props.schema as JsonSchema,
      props.uischema as unknown as UISchemaElement,
    ),
  )

  const errors = createMemo(() => {
    try {
      const valid = ajv.validate(props.schema, data())
      if (valid) return [] as string[]
      return (ajv.errors ?? []).map(
        (e) => `${e.instancePath || "/"} ${e.message ?? "invalid"}`,
      )
    } catch {
      return [] as string[]
    }
  })

  function updateField(path: string, value: unknown) {
    const next = setByPath(data(), path, value)
    setData(next)
    props.onChange?.(next)
  }

  return (
    <div class="jfs-pg-solid-vanilla">
      <For each={fields()}>
        {(field) => (
          <FieldInput
            field={field}
            value={getByPath(data(), field.path)}
            onInput={(value) => updateField(field.path, value)}
          />
        )}
      </For>
      <Show when={errors().length > 0}>
        <ul class="jfs-pg-solid-errors">
          <For each={errors()}>{(err) => <li>{err}</li>}</For>
        </ul>
      </Show>
    </div>
  )
}
