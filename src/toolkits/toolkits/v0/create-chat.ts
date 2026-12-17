import { z } from "zod";
import { briefSchema } from "./base";

type Settings = {
  V0_API_KEY?: string;
  V0_USER_ID?: string;
};

export function canCreateDesign(
  userId: string | undefined,
  settings: Settings,
) {
  return Boolean(
    userId && settings.V0_USER_ID === userId && settings.V0_API_KEY?.trim(),
  );
}

const chatSchema = z.object({
  privacy: z.literal("private"),
  webUrl: z.string().regex(/^https:\/\/v0\.(app|dev)\/chat\/[a-zA-Z0-9_-]+$/),
});

export type ChatResult = { url: string } | { error: string };

export async function createChat(
  input: unknown,
  userId: string | undefined,
  settings: Settings,
  request: typeof fetch = fetch,
): Promise<ChatResult> {
  // The review card can be replayed from history or viewed by another user.
  if (!canCreateDesign(userId, settings)) {
    return { error: "v0 generation is unavailable for this account." };
  }
  const brief = briefSchema.safeParse(input);
  if (!brief.success)
    return { error: "Check the length of your design brief." };

  try {
    const response = await request("https://api.v0.dev/v1/chats", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.V0_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: brief.data,
        chatPrivacy: "private",
        responseMode: "async",
        mcpServerIds: [],
      }),
      signal: AbortSignal.timeout(20000),
      redirect: "error",
      cache: "no-store",
    });
    if (response.ok) {
      const parsed = chatSchema.safeParse(await response.json());
      if (parsed.success) return { url: parsed.data.webUrl };
    }
  } catch {
    // The request may have reached v0. Never retry a billable creation automatically.
  }
  return {
    error:
      "Could not confirm creation. Check your v0 chats before trying again.",
  };
}
