import { NOT_APPLICABLE } from "./testers.js"
import type {
  DesignerRenderContext,
  DesignerRendererEntry,
} from "./types.js"

/** Merge renderer lists left-to-right (later entries appended). */
export function mergeRendererEntries<TComponent = unknown>(
  ...lists: Array<readonly DesignerRendererEntry<TComponent>[] | undefined>
): DesignerRendererEntry<TComponent>[] {
  const merged: DesignerRendererEntry<TComponent>[] = []
  for (const list of lists) {
    if (!list) continue
    merged.push(...list)
  }
  return merged
}

/**
 * Select the best renderer for a context (JSON Forms dispatch semantics).
 * Highest tester rank (>= 0) wins; ties → later entry.
 */
export function dispatchRenderer<TComponent = unknown>(
  entries: readonly DesignerRendererEntry<TComponent>[],
  ctx: DesignerRenderContext,
): DesignerRendererEntry<TComponent> | undefined {
  let best: DesignerRendererEntry<TComponent> | undefined
  let bestRank = NOT_APPLICABLE

  for (const entry of entries) {
    const rank = entry.tester(ctx)
    if (rank < 0) continue
    if (rank >= bestRank) {
      bestRank = rank
      best = entry
    }
  }

  return best
}
