/** Follow `html.dark` the same way demo chrome / Nuxt UI color preference does. */

export function isDocumentDark(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark")
  )
}

export function subscribeDocumentDark(
  onChange: (dark: boolean) => void,
): () => void {
  if (typeof document === "undefined") return () => {}

  const root = document.documentElement
  const notify = () => onChange(root.classList.contains("dark"))
  const observer = new MutationObserver(notify)
  observer.observe(root, { attributes: true, attributeFilter: ["class"] })
  notify()
  return () => observer.disconnect()
}
