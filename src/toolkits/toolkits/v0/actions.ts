"use server";

import { env } from "@/env";
import { auth } from "@/server/auth";
import { createChat } from "./create-chat";

export async function submitDesign(brief: string) {
  const session = await auth();
  return createChat(brief, session?.user?.id, env);
}
