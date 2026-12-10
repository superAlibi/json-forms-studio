import type {
  DesignerRenderContext,
  DesignerRenderSlot,
  RankedTester,
} from "./types.js"

/** Tester result meaning "this renderer cannot handle the context". */
export const NOT_APPLICABLE = -1

export type ContextPredicate = (ctx: DesignerRenderContext) => boolean

/** Compose predicates into a ranked tester (JSON Forms / JSE `rankWith` style). */
export function rankWith(
  rank: number,
  ...predicates: ContextPredicate[]
): RankedTester {
  return (ctx) => {
    for (const predicate of predicates) {
      if (!predicate(ctx)) return NOT_APPLICABLE
    }
    return rank
  }
}

export function and(...predicates: ContextPredicate[]): ContextPredicate {
  return (ctx) => predicates.every((predicate) => predicate(ctx))
}

export function or(...predicates: ContextPredicate[]): ContextPredicate {
  return (ctx) => predicates.some((predicate) => predicate(ctx))
}

export function not(predicate: ContextPredicate): ContextPredicate {
  return (ctx) => !predicate(ctx)
}

export function isSlot(slot: DesignerRenderSlot): ContextPredicate {
  return (ctx) => ctx.slot === slot
}

/** True when the selected ui-schema node is a Control. */
export function uiSchemaIsControl(): ContextPredicate {
  return (ctx) => ctx.uiSchema?.type === "Control"
}

/** Match selected ui-schema `type` (e.g. `Control`, `Group`). */
export function uiSchemaTypeIs(type: string): ContextPredicate {
  return (ctx) => ctx.uiSchema?.type === type
}

/**
 * Match resolved JSON Schema `format` (e.g. `file-ref`).
 * Requires selection-scoped dispatch to pass `jsonSchema`.
 */
export function schemaFormatIs(format: string): ContextPredicate {
  return (ctx) => {
    const schema = ctx.jsonSchema
    if (!schema || typeof schema !== "object") return false
    return schema.format === format
  }
}

/** Match resolved JSON Schema `type` string (e.g. `string`, `array`). */
export function schemaTypeIs(type: string): ContextPredicate {
  return (ctx) => {
    const schema = ctx.jsonSchema
    if (!schema || typeof schema !== "object") return false
    return schema.type === type
  }
}

export function always(): ContextPredicate {
  return () => true
}
