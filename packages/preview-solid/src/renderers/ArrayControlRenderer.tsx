import { For, Show } from "solid-js"
import type { ControlElement, JsonSchema } from "@jsonforms/core"
import { getAtPath, useSolidJsonForms } from "../context"

type Props = {
  control: ControlElement
  schema: JsonSchema
  path: string
}

export function ArrayControlRenderer(props: Props) {
  const ctx = useSolidJsonForms()
  const label =
    props.control.label === false
      ? ""
      : typeof props.control.label === "string" && props.control.label
        ? props.control.label
        : props.path.split(".").filter(Boolean).pop() || "Items"

  const items = () => {
    const raw = getAtPath(ctx.data(), props.path)
    return Array.isArray(raw) ? (raw as unknown[]) : []
  }

  const itemSchema = () =>
    props.schema.items && !Array.isArray(props.schema.items)
      ? (props.schema.items as JsonSchema)
      : undefined

  function setItems(next: unknown[]) {
    ctx.updateAt(props.path, next)
  }

  function addItem() {
    const schema = itemSchema()
    const blank =
      schema?.type === "object"
        ? {}
        : schema?.type === "number" || schema?.type === "integer"
          ? 0
          : schema?.type === "boolean"
            ? false
            : ""
    setItems([...items(), blank])
  }

  function removeAt(index: number) {
    setItems(items().filter((_, i) => i !== index))
  }

  function updateItem(index: number, value: unknown) {
    const next = [...items()]
    next[index] = value
    setItems(next)
  }

  return (
    <div class="jfs-array" data-testid="solid-array">
      <div class="jfs-array-toolbar">
        {label ? <strong>{label}</strong> : null}
        <button type="button" onClick={addItem} aria-label="Add item">
          +
        </button>
      </div>
      <Show
        when={items().length > 0}
        fallback={<p class="jfs-muted">No data</p>}
      >
        <For each={items()}>
          {(item, index) => (
            <div class="jfs-array-item">
              <Show
                when={itemSchema()?.type === "object"}
                fallback={
                  <input
                    type="text"
                    value={String(item ?? "")}
                    onInput={(e) =>
                      updateItem(index(), e.currentTarget.value)
                    }
                  />
                }
              >
                <input
                  type="text"
                  value={JSON.stringify(item ?? {})}
                  onInput={(e) => {
                    try {
                      updateItem(index(), JSON.parse(e.currentTarget.value))
                    } catch {
                      /* keep typing */
                    }
                  }}
                />
              </Show>
              <button
                type="button"
                aria-label="Remove item"
                onClick={() => removeAt(index())}
              >
                ×
              </button>
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}
