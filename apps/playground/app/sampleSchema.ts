import type { DesignerDocument, JsonSchema } from "@jsonforms-studio/core"

/**
 * Sample document for the file-ref chain.
 * `attachment` and `supportingFiles` are string properties with format `file-ref`.
 * Attachment starts with OCR card + drag options so the preview respects them.
 */
export const FILE_REF_SAMPLE_SCHEMA: JsonSchema = {
  type: "object",
  title: "Document submission",
  properties: {
    title: { type: "string", title: "Document title" },
    summary: { type: "string", title: "Summary" },
    attachment: {
      type: "string",
      title: "Attachment",
      format: "file-ref",
      description: "OCR document reference (card UI). Upload is stubbed locally.",
    },
    supportingFiles: {
      type: "string",
      title: "Supporting files",
      format: "file-ref",
      description: "Additional file references. Upload is stubbed locally.",
    },
    priority: { type: "integer", title: "Priority" },
    confidential: { type: "boolean", title: "Confidential" },
    category: {
      type: "string",
      title: "Category",
      enum: ["contract", "invoice", "other"],
    },
  },
  required: ["title", "attachment"],
}

export function createFileRefSampleDocument(): DesignerDocument {
  return {
    version: 1,
    jsonSchema: JSON.parse(JSON.stringify(FILE_REF_SAMPLE_SCHEMA)) as JsonSchema,
    activeStepId: "step-files",
    steps: [
      {
        id: "step-files",
        label: "Files",
        title: "Files",
        panel: {
          type: "VerticalLayout",
          elements: [
            {
              type: "Control",
              scope: "#/properties/title",
              label: "Document title",
            },
            {
              type: "Control",
              scope: "#/properties/attachment",
              label: "Attachment",
              options: {
                maxUploads: 2,
                presentation: "card",
                dragEnabled: true,
                ocrEnabled: true,
                ocrLanguage: "auto",
                cardAspect: "id-card",
                accept: "image/*,application/pdf",
                showPreview: true,
              },
            },
            {
              type: "Control",
              scope: "#/properties/category",
              label: "Category",
            },
          ],
        },
      },
    ],
  }
}

/**
 * Sample document for a nested object.
 * `address` is an object with its own properties, and `address.geo` is a
 * second nested object. This saved document keeps the older flattened Group
 * so previously saved layouts still open. Dropping Address creates nested Groups.
 */
export const OBJECT_SAMPLE_SCHEMA: JsonSchema = {
  type: "object",
  title: "Customer profile",
  properties: {
    fullName: { type: "string", title: "Full name" },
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
      required: ["street", "city"],
    },
    newsletter: { type: "boolean", title: "Subscribe to newsletter" },
  },
  required: ["fullName"],
}

export function createObjectSampleDocument(): DesignerDocument {
  return {
    version: 1,
    jsonSchema: JSON.parse(JSON.stringify(OBJECT_SAMPLE_SCHEMA)) as JsonSchema,
    activeStepId: "step-profile",
    steps: [
      {
        id: "step-profile",
        label: "Profile",
        title: "Profile",
        panel: {
          type: "VerticalLayout",
          elements: [
            {
              type: "Control",
              scope: "#/properties/fullName",
              label: "Full name",
            },
            {
              type: "Group",
              label: "Address",
              elements: [
                {
                  type: "Control",
                  scope: "#/properties/address/properties/street",
                  label: "Street",
                },
                {
                  type: "Control",
                  scope: "#/properties/address/properties/city",
                  label: "City",
                },
                {
                  type: "Control",
                  scope: "#/properties/address/properties/postalCode",
                  label: "Postal code",
                },
                {
                  type: "Control",
                  scope: "#/properties/address/properties/geo/properties/latitude",
                  label: "Latitude",
                },
                {
                  type: "Control",
                  scope: "#/properties/address/properties/geo/properties/longitude",
                  label: "Longitude",
                },
              ],
            },
            {
              type: "Control",
              scope: "#/properties/newsletter",
              label: "Subscribe to newsletter",
            },
          ],
        },
      },
    ],
  }
}

/** Starting data for the object sample so nested fields show values on load. */
export const OBJECT_SAMPLE_DATA: Record<string, unknown> = {
  fullName: "Ada Lovelace",
  address: {
    street: "12 Analytical Way",
    city: "London",
    postalCode: "SW1A 1AA",
    geo: { latitude: 51.5074, longitude: -0.1278 },
  },
  newsletter: true,
}

/**
 * Sample document for arrays.
 * `tags` is an array of strings; `contacts` is an array of objects whose item
 * fields live in the array Control's `options.detail` with item-relative scopes.
 */
export const ARRAY_SAMPLE_SCHEMA: JsonSchema = {
  type: "object",
  title: "Team roster",
  properties: {
    teamName: { type: "string", title: "Team name" },
    tags: {
      type: "array",
      title: "Tags",
      items: { type: "string", title: "Tag" },
    },
    contacts: {
      type: "array",
      title: "Contacts",
      items: {
        type: "object",
        title: "Contact",
        properties: {
          name: { type: "string", title: "Name" },
          email: { type: "string", title: "Email", format: "email" },
          role: {
            type: "string",
            title: "Role",
            enum: ["lead", "member", "reviewer"],
          },
          seats: { type: "integer", title: "Seats" },
          active: { type: "boolean", title: "Active" },
        },
        required: ["name"],
      },
    },
  },
  required: ["teamName"],
}

export function createArraySampleDocument(): DesignerDocument {
  return {
    version: 1,
    jsonSchema: JSON.parse(JSON.stringify(ARRAY_SAMPLE_SCHEMA)) as JsonSchema,
    activeStepId: "step-roster",
    steps: [
      {
        id: "step-roster",
        label: "Roster",
        title: "Roster",
        panel: {
          type: "VerticalLayout",
          elements: [
            {
              type: "Control",
              scope: "#/properties/teamName",
              label: "Team name",
            },
            {
              type: "Control",
              scope: "#/properties/tags",
              label: "Tags",
            },
            {
              type: "Control",
              scope: "#/properties/contacts",
              label: "Contacts",
              options: {
                detail: {
                  type: "VerticalLayout",
                  elements: [
                    {
                      type: "Control",
                      scope: "#/properties/name",
                      label: "Name",
                    },
                    {
                      type: "Control",
                      scope: "#/properties/email",
                      label: "Email",
                    },
                    {
                      type: "Control",
                      scope: "#/properties/role",
                      label: "Role",
                    },
                    {
                      type: "Control",
                      scope: "#/properties/seats",
                      label: "Seats",
                    },
                    {
                      type: "Control",
                      scope: "#/properties/active",
                      label: "Active",
                    },
                  ],
                },
              },
            },
          ],
        },
      },
    ],
  }
}

/** Starting data for the array sample so items appear on load and can be edited. */
export const ARRAY_SAMPLE_DATA: Record<string, unknown> = {
  teamName: "Platform",
  tags: ["forms", "schema"],
  contacts: [
    {
      name: "Grace Hopper",
      email: "grace@example.com",
      role: "lead",
      seats: 2,
      active: true,
    },
    {
      name: "Alan Turing",
      email: "alan@example.com",
      role: "reviewer",
      seats: 1,
      active: false,
    },
  ],
}

export type PlaygroundSampleId = "file-ref" | "object" | "array"

export type PlaygroundSample = {
  id: PlaygroundSampleId
  createDocument: () => DesignerDocument
  initialData: () => Record<string, unknown>
}

function cloneData(data: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(data)) as Record<string, unknown>
}

/** Cases the playground chrome can load, in display order. */
export const PLAYGROUND_SAMPLES: readonly PlaygroundSample[] = [
  {
    id: "file-ref",
    createDocument: createFileRefSampleDocument,
    initialData: () => ({}),
  },
  {
    id: "object",
    createDocument: createObjectSampleDocument,
    initialData: () => cloneData(OBJECT_SAMPLE_DATA),
  },
  {
    id: "array",
    createDocument: createArraySampleDocument,
    initialData: () => cloneData(ARRAY_SAMPLE_DATA),
  },
]

export function findPlaygroundSample(id: PlaygroundSampleId): PlaygroundSample {
  return PLAYGROUND_SAMPLES.find((sample) => sample.id === id) ?? PLAYGROUND_SAMPLES[0]!
}
