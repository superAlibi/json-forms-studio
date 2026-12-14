import type { JsonSchema } from "@jsonforms-studio/core"

/** Demo-only Person schema — not part of @jsonforms-studio/designer-* packages. */
export const DEMO_SAMPLE_SCHEMA: JsonSchema = {
  type: "object",
  title: "Person",
  properties: {
    name: { type: "string", title: "Full name" },
    email: { type: "string", title: "Email", format: "email" },
    age: { type: "integer", title: "Age" },
    address: {
      type: "object",
      title: "Address",
      properties: {
        street: { type: "string", title: "Street" },
        city: { type: "string", title: "City" },
      },
    },
    tags: {
      type: "array",
      title: "Tags",
      items: { type: "string" },
    },
    comments: {
      type: "array",
      title: "Comments",
      items: {
        type: "object",
        properties: {
          message: { type: "string", title: "Message" },
          date: { type: "string", title: "Date", format: "date" },
        },
      },
    },
  },
  required: ["name"],
}

export function cloneSampleSchema(): JsonSchema {
  return JSON.parse(JSON.stringify(DEMO_SAMPLE_SCHEMA)) as JsonSchema
}
