import type { DragPayload } from "@jfs/core"

export const JFS_DRAG_MIME = "application/x-jfs-drag"

let currentPayload: DragPayload | null = null

export function getCurrentDragPayload(): DragPayload | null {
  return currentPayload
}

export function setDragPayload(event: DragEvent, payload: DragPayload): void {
  currentPayload = payload
  const dt = event.dataTransfer
  if (!dt) return
  dt.effectAllowed = payload.kind === "panel-node" ? "move" : "copyMove"
  dt.setData(JFS_DRAG_MIME, JSON.stringify(payload))
  dt.setData("text/plain", payload.kind)
  const clear = () => {
    currentPayload = null
    window.removeEventListener("dragend", clear)
  }
  window.addEventListener("dragend", clear)
}

export function readDragPayload(event: DragEvent): DragPayload | null {
  const raw = event.dataTransfer?.getData(JFS_DRAG_MIME)
  if (raw) {
    try {
      return JSON.parse(raw) as DragPayload
    } catch {
      /* fall through */
    }
  }
  return currentPayload
}
