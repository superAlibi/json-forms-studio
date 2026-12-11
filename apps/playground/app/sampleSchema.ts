import type { DesignerDocument, JsonSchema } from "@jfs/core"

/**
 * Sample document for the file-ref chain.
 * `attachment` and `supportingFiles` are string properties with format `file-ref`.
 * The attachment control starts with `options.maxUploads` so the preview has a value to respect.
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
      description: "File reference. Upload is stubbed locally.",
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
              options: { maxUploads: 2 },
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
