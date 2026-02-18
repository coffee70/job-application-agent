import { z } from "zod";
import type { AgentActionDefinition } from "@hyperbrowser/agent/types";

export const UploadFileActionDefinition: AgentActionDefinition = {
  type: "upload_file",
  actionParams: z
    .object({
      filePath: z.string().describe("Absolute path to the file to upload"),
      targetDescription: z
        .string()
        .describe("Description of the upload field, e.g. 'resume', 'CV', 'cover letter'"),
    })
    .describe("Upload a file to a file input on the page"),
  run: async (ctx, params) => {
    const page = ctx.page;
    if (!page) {
      return { success: false, message: "No page context" };
    }
    try {
      const locator = page.locator('input[type="file"]').first();
      await locator.setInputFiles(params.filePath);
      return {
        success: true,
        message: `Uploaded file ${params.filePath} to ${params.targetDescription} field`,
      };
    } catch (err) {
      return {
        success: false,
        message: `Failed to upload: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  },
};
