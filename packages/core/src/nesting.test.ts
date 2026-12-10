import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { validatePanelNesting } from "./nesting.ts"
import type { PanelNode } from "./types.ts"

describe("validatePanelNesting", () => {
  it("allows root controls and one-level containers of controls", () => {
    const panel: PanelNode = {
      type: "VerticalLayout",
      elements: [
        { type: "Control", scope: "#/properties/name" },
        {
          type: "Group",
          label: "Address",
          elements: [{ type: "Control", scope: "#/properties/city" }],
        },
      ],
    }
    assert.deepEqual(validatePanelNesting(panel), [])
  })

  it("rejects nested containers", () => {
    const panel = {
      type: "VerticalLayout",
      elements: [
        {
          type: "Group",
          elements: [
            {
              type: "HorizontalLayout",
              elements: [],
            },
          ],
        },
      ],
    } as unknown as PanelNode

    const issues = validatePanelNesting(panel)
    assert.equal(issues.length, 1)
    assert.equal(issues[0]?.code, "NESTING_TOO_DEEP")
  })
})
