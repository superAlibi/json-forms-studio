import type { FileRefControlProps } from "./controls/file-ref/fileRefProps"

/** Resolved runtime options for the file-ref control (all serializable). */
export type FileRefResolvedOptions = Required<
  Pick<
    FileRefControlProps,
    | "maxUploads"
    | "presentation"
    | "dragEnabled"
    | "ocrEnabled"
    | "ocrLanguage"
    | "cardAspect"
    | "accept"
    | "showPreview"
  >
>

const DEFAULTS: FileRefResolvedOptions = {
  maxUploads: 1,
  presentation: "card",
  dragEnabled: true,
  ocrEnabled: true,
  ocrLanguage: "auto",
  cardAspect: "id-card",
  accept: "image/*,application/pdf",
  showPreview: true,
}

/** Read `options.maxUploads`. Missing or invalid values mean 1. */
export function readMaxUploads(
  options: Record<string, unknown> | undefined | null,
): number {
  return readFileRefOptions(options).maxUploads
}

function readBoolean(
  options: Record<string, unknown> | undefined | null,
  key: string,
  fallback: boolean,
): boolean {
  const raw = options?.[key]
  return typeof raw === "boolean" ? raw : fallback
}

function readEnum<T extends string>(
  options: Record<string, unknown> | undefined | null,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const raw = options?.[key]
  return typeof raw === "string" && (allowed as readonly string[]).includes(raw)
    ? (raw as T)
    : fallback
}

/**
 * Read all serializable file-ref options from `uiSchema.options`,
 * applying defaults for missing / invalid values.
 */
export function readFileRefOptions(
  options: Record<string, unknown> | undefined | null,
): FileRefResolvedOptions {
  const rawMax = options?.maxUploads
  const maxUploads =
    typeof rawMax === "number" && Number.isFinite(rawMax) && rawMax >= 1
      ? Math.floor(rawMax)
      : DEFAULTS.maxUploads

  const acceptRaw = options?.accept
  const accept =
    typeof acceptRaw === "string" && acceptRaw.trim() !== ""
      ? acceptRaw.trim()
      : DEFAULTS.accept

  return {
    maxUploads,
    presentation: readEnum(
      options,
      "presentation",
      ["card", "list"] as const,
      DEFAULTS.presentation,
    ),
    dragEnabled: readBoolean(options, "dragEnabled", DEFAULTS.dragEnabled),
    ocrEnabled: readBoolean(options, "ocrEnabled", DEFAULTS.ocrEnabled),
    ocrLanguage: readEnum(
      options,
      "ocrLanguage",
      ["auto", "zh", "en"] as const,
      DEFAULTS.ocrLanguage,
    ),
    cardAspect: readEnum(
      options,
      "cardAspect",
      ["auto", "id-card", "a4"] as const,
      DEFAULTS.cardAspect,
    ),
    accept,
    showPreview: readBoolean(options, "showPreview", DEFAULTS.showPreview),
  }
}

export function parseFileRefs(value: unknown): string[] {
  if (typeof value !== "string" || value.trim() === "") return []
  const trimmed = value.trim()
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string")
      }
    } catch {
      return [trimmed]
    }
  }
  return [trimmed]
}

export function serializeFileRefs(refs: string[], maxUploads: number): string {
  const clipped = refs.slice(0, Math.max(1, maxUploads))
  if (maxUploads <= 1) return clipped[0] ?? ""
  return JSON.stringify(clipped)
}

/** Reorder refs by moving `from` index to `to` index. */
export function reorderFileRefs(
  refs: string[],
  from: number,
  to: number,
): string[] {
  if (
    from < 0 ||
    to < 0 ||
    from >= refs.length ||
    to >= refs.length ||
    from === to
  ) {
    return refs.slice()
  }
  const next = refs.slice()
  const [item] = next.splice(from, 1)
  if (item === undefined) return refs.slice()
  next.splice(to, 0, item)
  return next
}
