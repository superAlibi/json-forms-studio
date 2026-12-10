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

export function always(): ContextPredicate {
  return () => true
}
