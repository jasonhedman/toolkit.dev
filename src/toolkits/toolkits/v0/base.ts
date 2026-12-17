import { z } from "zod";
import { createBaseTool } from "@/toolkits/create-tool";
import type { ToolkitConfig } from "@/toolkits/types";

export enum V0Tools {
  PrepareDesign = "prepare-design",
}

export const v0Parameters = z.object({});
export const maxBriefLength = 4000;
export const briefSchema = z.string().trim().min(1).max(maxBriefLength);

export const prepareDesign = createBaseTool({
  description:
    "Draft a self-contained UI brief for the user to edit and send to v0.",
  inputSchema: z.object({
    brief: briefSchema.describe(
      "Layout, content, interactions and visual style. Use sample data only.",
    ),
  }),
  outputSchema: z.object({ readyForReview: z.boolean() }),
});

export const baseV0ToolkitConfig: ToolkitConfig<
  V0Tools,
  typeof v0Parameters.shape
> = {
  tools: { [V0Tools.PrepareDesign]: prepareDesign },
  parameters: v0Parameters,
};
