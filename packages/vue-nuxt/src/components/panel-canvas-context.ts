import type { InjectionKey } from "vue"
import type { ControlNode, DropTarget } from "@jsonforms-studio/core"

export type PanelCanvasApi = {
  draggingPath: string | null
  isSelected: (path: string) => boolean
  isActive: (target: DropTarget) => boolean
  slotClass: (target: DropTarget, horizontal: boolean) => string[]
  controlCaption: (el: ControlNode) => string
  onSelect: (event: MouseEvent, path: string) => void
  onDragOver: (event: DragEvent, target: DropTarget) => void
  onDragLeave: (target: DropTarget) => void
  onDrop: (event: DragEvent, target: DropTarget) => void
  onNodeDragStart: (event: DragEvent, path: string) => void
  onNodeDragEnd: () => void
  remove: (path: string) => void
}

export const panelCanvasKey: InjectionKey<PanelCanvasApi> =
  Symbol("panel-canvas")
