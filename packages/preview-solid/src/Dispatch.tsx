import { For, Match, Switch } from "solid-js"
import type { UISchemaElement, ControlElement, Layout, GroupLayout } from "@jsonforms/core"
import { ControlRenderer } from "./renderers/ControlRenderer"
import { ArrayControlRenderer } from "./renderers/ArrayControlRenderer"
import {
  resolveSchema,
  scopeToPath,
  useSolidJsonForms,
} from "./context"

type Props = {
  uischema: UISchemaElement
}

export function Dispatch(props: Props) {
  const ctx = useSolidJsonForms()

  return (
    <Switch fallback={<p class="jfs-muted">Unsupported UI element.</p>}>
      <Match when={props.uischema.type === "VerticalLayout"}>
        <div class="jfs-layout-vertical" data-testid="solid-vertical">
          <For each={(props.uischema as Layout).elements ?? []}>
            {(child) => <Dispatch uischema={child} />}
          </For>
        </div>
      </Match>
      <Match when={props.uischema.type === "HorizontalLayout"}>
        <div class="jfs-layout-horizontal" data-testid="solid-horizontal">
          <For each={(props.uischema as Layout).elements ?? []}>
            {(child) => <Dispatch uischema={child} />}
          </For>
        </div>
      </Match>
      <Match when={props.uischema.type === "Group"}>
        <div class="jfs-group" data-testid="solid-group">
          <div class="jfs-group-label">
            {(props.uischema as GroupLayout).label || "Group"}
          </div>
          <For each={(props.uischema as Layout).elements ?? []}>
            {(child) => <Dispatch uischema={child} />}
          </For>
        </div>
      </Match>
      <Match when={props.uischema.type === "Control"}>
        {(() => {
          const control = props.uischema as ControlElement
          const scope = control.scope ?? "#"
          const path = scopeToPath(scope)
          const schema = resolveSchema(ctx.schema(), scope)
          if (schema?.type === "array") {
            return (
              <ArrayControlRenderer
                control={control}
                schema={schema}
                path={path}
              />
            )
          }
          return (
            <ControlRenderer control={control} schema={schema} path={path} />
          )
        })()}
      </Match>
    </Switch>
  )
}
