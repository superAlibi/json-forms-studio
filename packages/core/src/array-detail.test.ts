import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  canDrop,
  createEmptyDocument,
  applyDrop,
  moveNode,
  removeNode,
  updateControl,
  resolveSelection,
  selectionLabel,
  getNodeAtPath,
  getControlDetail,
  getActiveStep,
} from "./index.js"

const schemaWithComments = {
  type: "object",
  properties: {
    comments: {
      type: "array",
      title: "Comments",
      items: {
        type: "object",
        properties: {
          message: { type: "string", title: "Message" },
          date: { type: "string", title: "Date" },
        },
      },
    },
  },
}

function docWithArrayControl() {
  let doc = createEmptyDocument(schemaWithComments)
  doc = applyDrop(
    doc,
    {
      kind: "palette-property",
      scope: "#/properties/comments",
      label: "Comments",
      propertyKind: "array",
    },
    { location: "root" },
  ).doc
  return doc
}

describe("array detail canvas editing (ADR-0009)", () => {
  it("resolves detail child paths for select / inspector", () => {
    const doc = docWithArrayControl()
    const panel = getActiveStep(doc)!.panel
    const message = getNodeAtPath(panel, "root/0/detail/0")
    assert.ok(message && message.type === "Control")
    assert.equal(message.scope, "#/properties/message")

    const selected = resolveSelection(doc, "root/0/detail/0")
    assert.equal(selected?.kind, "control")
    assert.equal(selectionLabel(selected!), "Array item · Message")
  })

  it("updates a detail child via updateControl", () => {
    let doc = docWithArrayControl()
    doc = updateControl(doc, "root/0/detail/1", {
      label: "Posted on",
      hide: true,
    }).doc
    const date = getNodeAtPath(getActiveStep(doc)!.panel, "root/0/detail/1")
    assert.ok(date && date.type === "Control")
    assert.equal(date.label, "Posted on")
    assert.ok(date.rule)
    // Parent array Control detail still present
    const array = getNodeAtPath(getActiveStep(doc)!.panel, "root/0")
    assert.ok(array && array.type === "Control")
    assert.equal(getControlDetail(array)?.elements.length, 2)
  })

  it("reorders detail children within the same array", () => {
    let doc = docWithArrayControl()
    doc = moveNode(doc, "root/0/detail/0", {
      location: "detail",
      controlPath: "root/0",
      index: 2,
    }).doc
    const host = getNodeAtPath(getActiveStep(doc)!.panel, "root/0")
    assert.ok(host && host.type === "Control")
    const detail = getControlDetail(host)
    assert.deepEqual(
      detail?.elements.map((el) => el.scope),
      ["#/properties/date", "#/properties/message"],
    )
  })

  it("rejects moving a detail child onto the panel root", () => {
    const doc = docWithArrayControl()
    const panel = getActiveStep(doc)!.panel
    const allowed = canDrop(
      panel,
      { kind: "panel-node", path: "root/0/detail/0" },
      { location: "root" },
    )
    assert.equal(allowed.ok, false)
    assert.equal(allowed.issue?.code, "DETAIL_SCOPE_LOCKED")
  })

  it("rejects palette drops into detail", () => {
    const doc = docWithArrayControl()
    const panel = getActiveStep(doc)!.panel
    const allowed = canDrop(
      panel,
      {
        kind: "palette-property",
        scope: "#/properties/comments",
        propertyKind: "array",
      },
      { location: "detail", controlPath: "root/0", index: 0 },
    )
    assert.equal(allowed.ok, false)
    assert.equal(allowed.issue?.code, "DETAIL_DROP_REJECTED")
  })

  it("removes a detail child without removing the array Control", () => {
    let doc = docWithArrayControl()
    doc = removeNode(doc, "root/0/detail/0").doc
    const array = getNodeAtPath(getActiveStep(doc)!.panel, "root/0")
    assert.ok(array && array.type === "Control")
    assert.equal(array.scope, "#/properties/comments")
    assert.equal(getControlDetail(array)?.elements.length, 1)
    assert.equal(
      getControlDetail(array)?.elements[0]?.scope,
      "#/properties/date",
    )
  })
})
