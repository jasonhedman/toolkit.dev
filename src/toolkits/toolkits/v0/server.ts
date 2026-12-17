import { env } from "@/env";
import { auth } from "@/server/auth";
import { createServerToolkit } from "@/toolkits/create-toolkit";
import { baseV0ToolkitConfig, V0Tools } from "./base";
import { canCreateDesign } from "./create-chat";

export const v0ToolkitServer = createServerToolkit(
  baseV0ToolkitConfig,
  "When asked to design a UI with v0, prepare a brief for review. Exclude secrets and private data. Only the user can start generation from the review card.",
  async () => ({
    [V0Tools.PrepareDesign]: {
      callback: async () => ({
        readyForReview: canCreateDesign((await auth())?.user?.id, env),
      }),
      message:
        "The tool only prepares a draft. Never report that a v0 chat or preview was created.",
    },
  }),
);
