import { dispatchRenderer } from "./dispatch.js"
import type {
  DesignerRenderContext,
  DesignerRenderSlot,
  DesignerRendererEntry,
} from "./types.js"

export type RenderRegistry<TComponent = unknown> = {
  setEntries(entries: readonly DesignerRendererEntry<TComponent>[]): void
  register(...entries: DesignerRendererEntry<TComponent>[]): void
  list(): DesignerRendererEntry<TComponent>[]
  listBySlot(slot: DesignerRenderSlot): DesignerRendererEntry<TComponent>[]
  get(name: string): DesignerRendererEntry<TComponent> | undefined
  dispatch(
    ctx: DesignerRenderContext,
  ): DesignerRendererEntry<TComponent> | undefined
}

/**
 * Identity helper for a renderer registration (json-schema-editor extension pattern).
 * Prefer this name in @jsonforms-studio docs; {@link defineRendererEntry} is an alias.
 *
 * Options-slot entries should set {@link DesignerRendererEntry.propsSchema}
 * to the control's business `propsToSchema` export (tester + renderer + schema).
 */
export function defineRender<TComponent = unknown>(
  entry: DesignerRendererEntry<TComponent>,
): DesignerRendererEntry<TComponent> {
  return entry
}

/** Alias matching json-schema-editor `@jse/ui-schema` naming. */
export const defineRendererEntry = defineRender

/**
 * Convenience for Advanced options: requires business `propsSchema` alongside
 * tester + renderer so dispatch can feed the options panel.
 */
export function defineOptionsRender<TComponent = unknown>(
  entry: DesignerRendererEntry<TComponent> & {
    propsSchema: NonNullable<DesignerRendererEntry<TComponent>["propsSchema"]>
  },
): DesignerRendererEntry<TComponent> {
  return defineRender(entry)
}

export type CreateRenderRegistryOptions<TComponent = unknown> = {
  initial?: DesignerRendererEntry<TComponent>[]
}

export function createRenderRegistry<TComponent = unknown>(
  options: CreateRenderRegistryOptions<TComponent> = {},
): RenderRegistry<TComponent> {
  let entries: DesignerRendererEntry<TComponent>[] = [
    ...(options.initial ?? []),
  ]

  return {
    setEntries(next) {
      entries = [...next]
    },

    register(...next) {
      entries.push(...next)
    },

    list() {
      return [...entries]
    },

    listBySlot(slot) {
      return entries.filter((entry) => {
        const rank = entry.tester({ slot })
        return rank >= 0
      })
    },

    get(name) {
      for (let index = entries.length - 1; index >= 0; index -= 1) {
        const entry = entries[index]
        if (entry?.name === name) return entry
      }
      return undefined
    },

    dispatch(ctx) {
      return dispatchRenderer(entries, ctx)
    },
  }
}
