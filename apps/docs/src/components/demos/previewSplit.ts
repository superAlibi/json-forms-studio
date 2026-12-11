/** Session-persisted vertical split between a demo editor region and its preview. */

export type PreviewSplitHandle = {
  destroy: () => void
}

type AttachPreviewSplitOptions = {
  container: HTMLElement
  preview: HTMLElement
  scrollPane?: HTMLElement
  storageKey: string
  testId?: string
  splitter?: HTMLElement
}

const DEFAULT_RATIO = 0.42
const MIN_PREVIEW = 112
const MIN_EDIT = 160
const STYLE_ID = "jfs-preview-split-style"

function readSessionSplit(key: string): number | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (raw == null) return null
    const value = Number(raw)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

function writeSessionSplit(key: string, value: number) {
  try {
    sessionStorage.setItem(key, String(Math.round(value)))
  } catch {
    /* sessionStorage may be unavailable */
  }
}

function ensureSplitStyles() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement("style")
  style.id = STYLE_ID
  style.textContent = `
.jfs-preview-split-host {
  overflow: hidden !important;
  min-height: 0;
}
.jfs-preview-split-host > .jfs-preview-split-edit {
  flex: 1 1 auto !important;
  min-height: 0 !important;
  overflow: hidden;
}
.jfs-preview-split-pane {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto !important;
  min-height: 0 !important;
  overflow: hidden;
  box-sizing: border-box;
}
.jfs-preview-split {
  flex: 0 0 8px;
  height: 8px;
  cursor: row-resize;
  touch-action: none;
  position: relative;
  z-index: 3;
  background: var(--ui-bg-muted, #f4f4f5);
  border-top: 1px solid var(--ui-border, #e4e4e7);
  border-bottom: 1px solid var(--ui-border, #e4e4e7);
}
.jfs-preview-split::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 2.5rem;
  height: 2px;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  background: var(--ui-border-accented, #a1a1aa);
}
.jfs-preview-split:hover,
.jfs-preview-split:focus-visible,
.jfs-preview-split[data-dragging="true"] {
  background: color-mix(in oklab, var(--ui-primary, #2563eb) 18%, var(--ui-bg-muted, #f4f4f5));
  outline: none;
}
.jfs-preview-split:focus-visible {
  box-shadow: inset 0 0 0 1px var(--ui-primary, #2563eb);
}
`
  document.head.appendChild(style)
}

export function attachPreviewSplit(
  options: AttachPreviewSplitOptions,
): PreviewSplitHandle {
  ensureSplitStyles()

  const { container, preview, storageKey } = options
  const scrollPane = options.scrollPane ?? preview
  const createdSplitter = !options.splitter
  const splitter = options.splitter ?? document.createElement("div")

  if (createdSplitter) {
    splitter.className = "jfs-preview-split"
    preview.parentElement?.insertBefore(splitter, preview)
  } else {
    splitter.classList.add("jfs-preview-split")
  }

  splitter.setAttribute("role", "separator")
  splitter.setAttribute("aria-orientation", "horizontal")
  splitter.setAttribute("aria-label", "Resize preview")
  splitter.tabIndex = 0
  if (options.testId) splitter.dataset.testid = options.testId

  const edit = splitter.previousElementSibling
  container.classList.add("jfs-preview-split-host")
  if (edit instanceof HTMLElement) edit.classList.add("jfs-preview-split-edit")
  preview.classList.add("jfs-preview-split-pane")

  const previousPaneOverflow = scrollPane.style.overflowY
  const previousPaneHeight = scrollPane.style.height
  scrollPane.style.overflowY = "auto"
  scrollPane.style.minHeight = "0"
  if (scrollPane !== preview) {
    scrollPane.style.height = "100%"
    scrollPane.style.boxSizing = "border-box"
  }
  scrollPane.dataset.previewScroll = "true"

  let current = 0
  let frame = 0

  function clamp(height: number) {
    const total = container.clientHeight
    const splitterH = splitter.getBoundingClientRect().height || 8
    const max = Math.max(MIN_PREVIEW, total - MIN_EDIT - splitterH)
    const min = Math.min(MIN_PREVIEW, max)
    if (!Number.isFinite(height)) return Math.round(Math.min(max, Math.max(min, total * DEFAULT_RATIO)))
    return Math.round(Math.min(max, Math.max(min, height)))
  }

  function apply(height: number, persist: boolean) {
    const next = clamp(height)
    current = next
    preview.style.height = `${next}px`
    preview.style.flexBasis = `${next}px`
    preview.style.flexGrow = "0"
    preview.style.flexShrink = "0"
    splitter.setAttribute("aria-valuenow", String(next))
    splitter.setAttribute("aria-valuemin", String(MIN_PREVIEW))
    splitter.setAttribute("aria-valuemax", String(clamp(Number.POSITIVE_INFINITY)))
    if (persist) writeSessionSplit(storageKey, next)
    return next
  }

  function applyInitial() {
    if (container.clientHeight < 40) {
      frame = requestAnimationFrame(applyInitial)
      return
    }
    const stored = readSessionSplit(storageKey)
    apply(stored ?? container.clientHeight * DEFAULT_RATIO, false)
  }

  applyInitial()

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    event.preventDefault()
    splitter.dataset.dragging = "true"
    const startY = event.clientY
    const startH = preview.getBoundingClientRect().height
    const previousCursor = document.body.style.cursor
    const previousSelect = document.body.style.userSelect
    document.body.style.cursor = "row-resize"
    document.body.style.userSelect = "none"

    const onMove = (ev: PointerEvent) => {
      apply(startH + (startY - ev.clientY), false)
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      delete splitter.dataset.dragging
      document.body.style.cursor = previousCursor
      document.body.style.userSelect = previousSelect
      writeSessionSplit(storageKey, current)
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 48 : 16
    if (event.key === "ArrowUp") {
      event.preventDefault()
      apply(current + step, true)
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      apply(current - step, true)
    } else if (event.key === "Home") {
      event.preventDefault()
      apply(container.clientHeight * DEFAULT_RATIO, true)
    }
  }

  const onDoubleClick = () => {
    apply(container.clientHeight * DEFAULT_RATIO, true)
  }

  splitter.addEventListener("pointerdown", onPointerDown)
  splitter.addEventListener("keydown", onKeyDown)
  splitter.addEventListener("dblclick", onDoubleClick)

  const observer = new ResizeObserver(() => {
    if (container.clientHeight < 40) return
    apply(current || container.clientHeight * DEFAULT_RATIO, false)
  })
  observer.observe(container)

  return {
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      splitter.removeEventListener("pointerdown", onPointerDown)
      splitter.removeEventListener("keydown", onKeyDown)
      splitter.removeEventListener("dblclick", onDoubleClick)
      if (createdSplitter) splitter.remove()
      container.classList.remove("jfs-preview-split-host")
      if (edit instanceof HTMLElement) edit.classList.remove("jfs-preview-split-edit")
      preview.classList.remove("jfs-preview-split-pane")
      preview.style.height = ""
      preview.style.flexBasis = ""
      preview.style.flexGrow = ""
      preview.style.flexShrink = ""
      scrollPane.style.overflowY = previousPaneOverflow
      scrollPane.style.height = previousPaneHeight
      delete scrollPane.dataset.previewScroll
    },
  }
}
