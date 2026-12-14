import type { DragPayload } from "@jsonforms-studio/core"

export const JFS_DRAG_MIME = "application/x-jfs-drag"
export const JFS_DRAG_PREFIX = "jfs-drag:"

let currentPayload: DragPayload | null = null
let clearTimer: ReturnType<typeof setTimeout> | null = null

export function getCurrentDragPayload(): DragPayload | null {
  return currentPayload
}

export function setDragPayload(event: DragEvent, payload: DragPayload): void {
  if (clearTimer) {
    clearTimeout(clearTimer)
    clearTimer = null
  }
  currentPayload = payload
  const dt = event.dataTransfer
  if (!dt) return
  dt.effectAllowed = payload.kind === "panel-node" ? "move" : "copyMove"
  const raw = JSON.stringify(payload)
  // Custom MIME + text/plain fallback (some browsers only expose text/* on drop,
  // and dragend can race ahead of drop — keep a delayed in-memory copy too).
  dt.setData(JFS_DRAG_MIME, raw)
  dt.setData("text/plain", `${JFS_DRAG_PREFIX}${raw}`)

  const clear = () => {
    window.removeEventListener("dragend", clear)
    // Defer clear so drop handlers that run after dragend still see the payload.
    clearTimer = setTimeout(() => {
      currentPayload = null
      clearTimer = null
    }, 50)
  }
  window.addEventListener("dragend", clear)
}

export function readDragPayload(event: DragEvent): DragPayload | null {
  const dt = event.dataTransfer
  if (dt) {
    const custom = dt.getData(JFS_DRAG_MIME)
    if (custom) {
      try {
        return JSON.parse(custom) as DragPayload
      } catch {
        /* fall through */
      }
    }
    const plain = dt.getData("text/plain")
    if (plain.startsWith(JFS_DRAG_PREFIX)) {
      try {
        return JSON.parse(plain.slice(JFS_DRAG_PREFIX.length)) as DragPayload
      } catch {
        /* fall through */
      }
    }
  }
  return currentPayload
}

/** True when the active drag looks like a JFS palette/panel drag. */
export function isJfsDrag(event: DragEvent): boolean {
  if (currentPayload) return true
  const types = event.dataTransfer?.types
  if (!types) return false
  const list = [...types]
  return (
    list.includes(JFS_DRAG_MIME) ||
    list.includes("text/plain") ||
    list.includes("Text")
  )
}
