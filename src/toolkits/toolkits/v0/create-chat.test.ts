import assert from "node:assert/strict";
import { test } from "node:test";
import { createChat } from "./create-chat";
import { maxBriefLength } from "./base";

const settings = { V0_API_KEY: "fixture-only", V0_USER_ID: "owner" };
const chat = { privacy: "private", webUrl: "https://v0.app/chat/demo-123" };

void test("missing configuration, other sessions and invalid briefs never call v0", async () => {
  let calls = 0;
  const request = async () => {
    calls++;
    return Response.json(chat);
  };
  for (const user of [undefined, "", "other"]) {
    assert.ok("error" in (await createChat("UI", user, settings, request)));
  }
  for (const config of [
    {},
    { V0_USER_ID: "owner" },
    { V0_API_KEY: "unused" },
  ]) {
    assert.ok("error" in (await createChat("UI", "owner", config, request)));
  }
  for (const input of [
    "   ",
    "a".repeat(maxBriefLength + 1),
    { message: "x" },
  ]) {
    assert.ok("error" in (await createChat(input, "owner", settings, request)));
  }
  assert.equal(calls, 0);
});

void test("send only the reviewed brief and return only the private chat URL", async () => {
  let calls = 0;
  const result = await createChat(
    "  Sample UI  ",
    "owner",
    settings,
    async (url, init) => {
      calls++;
      assert.equal(url, "https://api.v0.dev/v1/chats");
      assert.equal(init?.method, "POST");
      assert.equal(init?.redirect, "error");
      assert.equal(
        new Headers(init?.headers).get("authorization"),
        "Bearer fixture-only",
      );
      assert.ok(typeof init?.body === "string");
      assert.deepEqual(JSON.parse(init.body), {
        message: "Sample UI",
        chatPrivacy: "private",
        responseMode: "async",
        mcpServerIds: [],
      });
      return Response.json({ ...chat, messages: ["private contents"] });
    },
  );
  assert.equal(calls, 1);
  assert.deepEqual(result, { url: chat.webUrl });
});

void test("do not expose provider errors, link to other origins or retry on ambiguous results", async () => {
  for (const response of [
    new Response("upstream detail", { status: 429 }),
    new Response("malformed"),
    Response.json({ ...chat, privacy: "public" }),
    Response.json({ ...chat, webUrl: "https://v0.app.example.org/chat/a" }),
    Response.json({ ...chat, webUrl: "javascript:alert(0)" }),
    undefined,
  ]) {
    let calls = 0;
    const result = await createChat("UI", "owner", settings, async () => {
      calls++;
      if (!response) throw new Error("upstream detail");
      return response;
    });
    assert.equal(calls, 1);
    assert.ok("error" in result);
    assert.doesNotMatch(result.error, /upstream detail|fixture-only/);
  }
});
