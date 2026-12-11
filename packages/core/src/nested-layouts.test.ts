import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { createEmptyDocument } from "./document.ts"
import {
  addContainer,
  applyDrop,
  moveNode,
  updateContainer,
} from "./commands.ts"
import { canDrop } from "./placement.ts"
import { getNodeAtPath, parsePath } from "./paths.ts"
import { resolveSelection } from "./selection.ts"
import { collectUsedScopeSet, countScopeUsage } from "./scopes.ts"
import { validateDocument } from "./validate.ts"
import { parseDocument, serializeDocument } from "./serialize.ts"
import {
  NESTING_WARN_DEPTH,
  maxContainerDepth,
  panelHasDeepNesting,
} from "./nesting.ts"
import { buildSelectionHierarchy } from "./render/slot-context.ts"
import type { ContainerNode, DesignerDocument, PanelNode } from "./types.ts"

const addressSchema = {
  type: "object",
  properties: {
    address: {
      type: "object",
      title: "Address",
      properties: {
        street: { type: "string", title: "Street" },
        city: { type: "string", title: "City" },
        postalCode: { type: "string", title: "Postal code" },
        geo: {
          type: "object",
          title: "Coordinates",
          properties: {
            latitude: { type: "number", title: "Latitude" },
            longitude: { type: "number", title: "Longitude" },
          },
        },
      },
    },
  },
}

function panelOf(doc: DesignerDocument): PanelNode {
  return doc.steps[0]!.panel
}

describe("nested layouts", () => {
  it("parses nested element paths", () => {
    const parsed = parsePath("root/0/elements/1/elements/2")
    assert.deepEqual(parsed, { kind: "node", indices: [0, 1, 2] })
    assert.equal(parsePath("root/0/elements/1/detail/0")?.kind, "detail")
  })

  it("places a layout inside another layout", () => {
    let doc = createEmptyDocument()
    doc = addContainer(doc, "VerticalLayout", "Outer").doc
    const placed = applyDrop(
      doc,
      { kind: "palette-container", containerType: "HorizontalLayout" },
      { location: "container", containerPath: "root/0" },
    )
    assert.equal(
      placed.issues.some((issue) => issue.code === "NESTING_SELF_DESCENDANT"),
      false,
    )
    const outer = panelOf(placed.doc).elements[0]
    assert.ok(outer && outer.type === "VerticalLayout")
    assert.equal(outer.elements[0]?.type, "HorizontalLayout")

    const nested = applyDrop(
      placed.doc,
      { kind: "palette-container", containerType: "Group", label: "Inner" },
      { location: "container", containerPath: "root/0/elements/0" },
    )
    const horizontal = (
      panelOf(nested.doc).elements[0] as ContainerNode
    ).elements[0]
    assert.ok(horizontal && horizontal.type === "HorizontalLayout")
    assert.equal(horizontal.elements[0]?.type, "Group")
    assert.equal(resolveSelection(nested.doc, "root/0/elements/0/elements/0")?.kind, "container")
    assert.deepEqual(
      buildSelectionHierarchy(nested.doc, "root/0/elements/0/elements/0").map(
        (level) => level.kind,
      ),
      ["panel", "container", "container", "container"],
    )

    const updated = updateContainer(
      nested.doc,
      "root/0/elements/0/elements/0",
      { label: "Renamed", type: "VerticalLayout" },
    )
    const inner = getNodeAtPath(panelOf(updated.doc), "root/0/elements/0/elements/0")
    assert.ok(inner && inner.type === "VerticalLayout")
    assert.equal(inner.label, "Renamed")
  })

  it("rejects dropping a container into itself or a descendant", () => {
    let doc = createEmptyDocument()
    doc = addContainer(doc, "Group", "Outer").doc
    doc = applyDrop(
      doc,
      { kind: "palette-container", containerType: "VerticalLayout" },
      { location: "container", containerPath: "root/0" },
    ).doc
    doc = applyDrop(
      doc,
      { kind: "palette-container", containerType: "HorizontalLayout" },
      { location: "container", containerPath: "root/0/elements/0" },
    ).doc

    const panel = panelOf(doc)
    const intoSelf = canDrop(
      panel,
      { kind: "panel-node", path: "root/0" },
      { location: "container", containerPath: "root/0" },
    )
    assert.equal(intoSelf.ok, false)
    assert.equal(intoSelf.issue?.code, "NESTING_SELF_DESCENDANT")

    const intoDescendant = canDrop(
      panel,
      { kind: "panel-node", path: "root/0" },
      { location: "container", containerPath: "root/0/elements/0/elements/0" },
    )
    assert.equal(intoDescendant.ok, false)
    assert.equal(intoDescendant.issue?.code, "NESTING_SELF_DESCENDANT")

    const rejected = moveNode(doc, "root/0", {
      location: "container",
      containerPath: "root/0/elements/0",
    })
    assert.equal(rejected.doc, doc)
    assert.equal(rejected.issues[0]?.code, "NESTING_SELF_DESCENDANT")
    assert.equal(panelOf(rejected.doc).elements[0]?.type, "Group")
  })

  it("warns at nesting depth 4 without blocking the drop", () => {
    assert.equal(NESTING_WARN_DEPTH, 4)
    let doc = createEmptyDocument()
    doc = addContainer(doc, "Group", "L1").doc
    doc = applyDrop(
      doc,
      { kind: "palette-container", containerType: "VerticalLayout" },
      { location: "container", containerPath: "root/0" },
    ).doc
    doc = applyDrop(
      doc,
      { kind: "palette-container", containerType: "HorizontalLayout" },
      { location: "container", containerPath: "root/0/elements/0" },
    ).doc
    assert.equal(maxContainerDepth(panelOf(doc)), 3)
    assert.equal(panelHasDeepNesting(panelOf(doc)), false)

    const deep = applyDrop(
      doc,
      { kind: "palette-container", containerType: "Group", label: "L4" },
      {
        location: "container",
        containerPath: "root/0/elements/0/elements/0",
      },
    )
    assert.notEqual(deep.doc, doc)
    assert.equal(maxContainerDepth(panelOf(deep.doc)), 4)
    assert.equal(panelHasDeepNesting(panelOf(deep.doc)), true)
    assert.ok(deep.issues.some((issue) => issue.code === "NESTING_DEPTH_WARNING"))
    const level3 = (
      (panelOf(deep.doc).elements[0] as ContainerNode).elements[0] as ContainerNode
    ).elements[0] as ContainerNode
    assert.equal(level3.elements[0]?.type, "Group")

    const stillEditable = updateContainer(
      deep.doc,
      "root/0/elements/0/elements/0/elements/0",
      { label: "Still editable" },
    )
    const edited = getNodeAtPath(
      panelOf(stillEditable.doc),
      "root/0/elements/0/elements/0/elements/0",
    )
    assert.ok(edited && edited.type === "Group")
    assert.equal(edited.label, "Still editable")
  })

  it("drops Address with Coordinates kept as a nested Group", () => {
    let doc = createEmptyDocument(addressSchema)
    doc = applyDrop(
      doc,
      {
        kind: "palette-property",
        scope: "#/properties/address",
        label: "Address",
        propertyKind: "object",
      },
      { location: "root" },
    ).doc
    const address = panelOf(doc).elements[0]
    assert.ok(address && address.type === "Group")
    assert.equal(address.label, "Address")
    const coordinates = address.elements.find(
      (el) => el.type === "Group" && el.label === "Coordinates",
    )
    assert.ok(coordinates && coordinates.type === "Group")
    assert.deepEqual(
      coordinates.elements.map((el) =>
        el.type === "Control" ? el.scope : el.type,
      ),
      [
        "#/properties/address/properties/geo/properties/latitude",
        "#/properties/address/properties/geo/properties/longitude",
      ],
    )
    assert.equal(
      address.elements.filter((el) => el.type === "Control").length,
      3,
    )

    const used = collectUsedScopeSet(doc)
    assert.equal(
      used.has("#/properties/address/properties/geo/properties/latitude"),
      true,
    )
    assert.equal(
      countScopeUsage(doc).get(
        "#/properties/address/properties/geo/properties/longitude",
      ),
      1,
    )
    assert.equal(
      validateDocument(doc).some((issue) => issue.code === "SCOPE_DANGLING"),
      false,
    )

    const dangling = structuredClone(doc)
    const nested = (panelOf(dangling).elements[0] as ContainerNode)
      .elements.find((el) => el.type === "Group") as ContainerNode
    const leaf = nested.elements[0]
    if (leaf && leaf.type === "Control") leaf.scope = "#/properties/missing"
    assert.ok(
      validateDocument(dangling).some((issue) => issue.code === "SCOPE_DANGLING"),
    )
  })

  it("imports nested documents and keeps flattened documents open", () => {
    const nested = {
      version: 1 as const,
      jsonSchema: addressSchema,
      steps: [
        {
          id: "s1",
          label: "One",
          panel: {
            type: "VerticalLayout" as const,
            elements: [
              {
                type: "Group" as const,
                label: "Address",
                elements: [
                  {
                    type: "Control" as const,
                    scope: "#/properties/address/properties/street",
                  },
                  {
                    type: "Group" as const,
                    label: "Coordinates",
                    elements: [
                      {
                        type: "Control" as const,
                        scope:
                          "#/properties/address/properties/geo/properties/latitude",
                      },
                      {
                        type: "VerticalLayout" as const,
                        elements: [
                          {
                            type: "HorizontalLayout" as const,
                            elements: [
                              {
                                type: "Group" as const,
                                elements: [],
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      ],
    }
    const parsed = parseDocument(JSON.stringify(nested))
    assert.ok(parsed.doc)
    const coordinates = (
      parsed.doc.steps[0]!.panel.elements[0] as ContainerNode
    ).elements[1]
    assert.ok(coordinates && coordinates.type === "Group")
    assert.equal(coordinates.label, "Coordinates")
    assert.equal(parsed.doc.steps[0]!.panel.elements[0]?.type, "Group")

    const roundTrip = parseDocument(serializeDocument(parsed.doc))
    assert.ok(roundTrip.doc)
    assert.deepEqual(roundTrip.doc, parsed.doc)

    const flattened = parseDocument(
      JSON.stringify({
        version: 1,
        jsonSchema: addressSchema,
        steps: [
          {
            id: "s1",
            label: "One",
            panel: {
              type: "VerticalLayout",
              elements: [
                {
                  type: "Group",
                  label: "Address",
                  elements: [
                    {
                      type: "Control",
                      scope: "#/properties/address/properties/street",
                    },
                    {
                      type: "Control",
                      scope:
                        "#/properties/address/properties/geo/properties/latitude",
                    },
                    {
                      type: "Control",
                      scope:
                        "#/properties/address/properties/geo/properties/longitude",
                    },
                  ],
                },
              ],
            },
          },
        ],
      }),
    )
    assert.ok(flattened.doc)
    const group = flattened.doc.steps[0]!.panel.elements[0]
    assert.ok(group && group.type === "Group")
    assert.equal(group.elements.every((el) => el.type === "Control"), true)
  })

  it("moves a nested container and adjusts later sibling paths", () => {
    let doc = createEmptyDocument()
    doc = addContainer(doc, "Group", "A").doc
    doc = addContainer(doc, "Group", "B").doc
    doc = applyDrop(
      doc,
      { kind: "palette-container", containerType: "VerticalLayout" },
      { location: "container", containerPath: "root/1" },
    ).doc
    doc = moveNode(doc, "root/0", {
      location: "container",
      containerPath: "root/1",
    }).doc
    const panel = panelOf(doc)
    assert.equal(panel.elements.length, 1)
    const host = panel.elements[0]
    assert.ok(host && host.type === "Group")
    assert.equal(host.label, "B")
    assert.equal(host.elements[0]?.type, "VerticalLayout")
    assert.equal(host.elements[1]?.type, "Group")
    assert.equal((host.elements[1] as ContainerNode).label, "A")
  })
})
