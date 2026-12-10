import type { PreviewMountFn, PreviewTargetId } from "./types"

type LazyMount = () => Promise<{ default: PreviewMountFn }>

const loaders: Record<PreviewTargetId, LazyMount> = {
  "vue-vanilla": () =>
    import("./vue/mountVanilla").then((m) => ({ default: m.mountVueVanilla })),
  "vue-vuetify": () =>
    import("./vue/mountVuetify").then((m) => ({ default: m.mountVueVuetify })),
  "react-vanilla": () =>
    import("./react/mountVanilla").then((m) => ({
      default: m.mountReactVanilla,
    })),
  "react-material": () =>
    import("./react/mountMaterial").then((m) => ({
      default: m.mountReactMaterial,
    })),
  "solid-vanilla": () =>
    import("./solid/mountVanilla").then((m) => ({
      default: m.mountSolidVanilla,
    })),
}

const cache = new Map<PreviewTargetId, PreviewMountFn>()

export async function loadPreviewMount(
  id: PreviewTargetId,
): Promise<PreviewMountFn> {
  const hit = cache.get(id)
  if (hit) return hit
  const mod = await loaders[id]()
  cache.set(id, mod.default)
  return mod.default
}
