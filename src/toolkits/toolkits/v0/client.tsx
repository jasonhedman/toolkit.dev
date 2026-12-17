import { PanelsTopLeft } from "lucide-react";
import { createClientToolkit } from "@/toolkits/create-toolkit";
import { createClientTool } from "@/toolkits/create-tool";
import { ToolkitGroups } from "@/toolkits/types";
import { baseV0ToolkitConfig, prepareDesign, V0Tools } from "./base";
import { DesignReview } from "./design-review";

export const v0ClientToolkit = createClientToolkit(
  baseV0ToolkitConfig,
  {
    name: "v0",
    description: "Review a UI brief and start a private design in v0.",
    icon: PanelsTopLeft,
    form: null,
    type: ToolkitGroups.Native,
    envVars: [
      {
        type: "all",
        keys: ["V0_API_KEY", "V0_USER_ID"],
        description:
          "Set the v0 API key and the Toolkit user ID allowed to spend its credits.",
      },
    ],
  },
  {
    [V0Tools.PrepareDesign]: createClientTool(prepareDesign, {
      CallComponent: () => <p>Preparing a v0 design brief…</p>,
      ResultComponent: ({ args, result }) =>
        result.readyForReview ? (
          <DesignReview initialBrief={args.brief} />
        ) : (
          <p>v0 generation is unavailable for this account.</p>
        ),
    }),
  },
);
