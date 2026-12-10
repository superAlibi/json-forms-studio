import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  createRenderRegistry,
  defineRender,
  dispatchRenderer,
  isSlot,
  mergeRendererEntries,
  NOT_APPLICABLE,
  rankWith,
} from "./index.js"

describe("defineRender / registry", () => {
  it("defineRender returns the entry unchanged", () => {
    const entry = defineRender({
      name: "palette-default",
      renderer: "Palette",
      tester: rankWith(1, isSlot("palette")),
    })
    assert.equal(entry.name, "palette-default")
    assert.equal(entry.tester({ slot: "palette" }), 1)
    assert.equal(entry.tester({ slot: "inspector" }), NOT_APPLICABLE)
  })

  it("dispatch picks highest rank; ties prefer later", () => {
    const low = defineRender({
      name: "low",
      renderer: "A",
      tester: rankWith(1, isSlot("designArea")),
    })
    const high = defineRender({
      name: "high",
      renderer: "B",
      tester: rankWith(5, isSlot("designArea")),
    })
    const tieLater = defineRender({
      name: "tie-later",
      renderer: "C",
      tester: rankWith(5, isSlot("designArea")),
    })

    assert.equal(
      dispatchRenderer([low, high], { slot: "designArea" })?.name,
      "high",
    )
    assert.equal(
      dispatchRenderer([high, tieLater], { slot: "designArea" })?.name,
      "tie-later",
    )
  })

  it("registry register / listBySlot / get", () => {
    const registry = createRenderRegistry({
      initial: [
        defineRender({
          name: "palette-a",
          renderer: 1,
          tester: rankWith(1, isSlot("palette")),
        }),
      ],
    })
    registry.register(
      defineRender({
        name: "inspector-a",
        renderer: 2,
        tester: rankWith(1, isSlot("inspector")),
      }),
    )
    assert.equal(registry.listBySlot("palette").length, 1)
    assert.equal(registry.listBySlot("inspector").length, 1)
    assert.equal(registry.get("inspector-a")?.renderer, 2)
    assert.equal(registry.dispatch({ slot: "palette" })?.name, "palette-a")
  })

  it("mergeRendererEntries concatenates", () => {
    const a = [
      defineRender({
        name: "a",
        renderer: "a",
        tester: rankWith(1, isSlot("palette")),
      }),
    ]
    const b = [
      defineRender({
        name: "b",
        renderer: "b",
        tester: rankWith(2, isSlot("palette")),
      }),
    ]
    const merged = mergeRendererEntries(a, undefined, b)
    assert.deepEqual(
      merged.map((e) => e.name),
      ["a", "b"],
    )
  })
})
