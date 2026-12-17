"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { submitDesign } from "./actions";
import { maxBriefLength } from "./base";
import type { ChatResult } from "./create-chat";

export function DesignReview({ initialBrief }: { initialBrief: string }) {
  const [brief, setBrief] = useState(initialBrief);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ChatResult>();

  async function submit() {
    setPending(true);
    setResult(undefined);
    try {
      setResult(await submitDesign(brief));
    } catch {
      setResult({
        error: "Connection lost. Check your v0 chats before trying again.",
      });
    } finally {
      setPending(false);
    }
  }

  if (result && "url" in result) {
    return (
      <div role="status" className="space-y-2">
        <p>
          Private chat created. Follow generation and preview your design in v0.
        </p>
        <Button asChild size="sm">
          <a href={result.url} target="_blank" rel="noopener noreferrer">
            Open in v0
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block space-y-2">
        <span className="font-medium">Review your v0 design brief</span>
        <Textarea
          rows={6}
          value={brief}
          maxLength={maxBriefLength}
          disabled={pending}
          onChange={(event) => setBrief(event.target.value)}
        />
      </label>
      <p className="text-muted-foreground text-sm">
        Each submission sends this text to a new private chat and can use v0
        credits. Remove sensitive details first.
      </p>
      {result && (
        <p role="alert" className="text-destructive">
          {result.error}
        </p>
      )}
      <Button
        type="button"
        size="sm"
        disabled={pending || !brief.trim()}
        onClick={submit}
      >
        {pending ? "Starting v0…" : "Create private v0 chat"}
      </Button>
    </div>
  );
}
