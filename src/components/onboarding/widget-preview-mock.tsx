"use client";

import { MessageCircle } from "lucide-react";
import { ONBOARDING_GOALS } from "@/lib/onboarding/config";
import type { ChatbotGoal } from "@/types/database";

interface WidgetPreviewMockProps {
  companyName: string;
  goal?: ChatbotGoal;
  websiteUrl?: string;
}

export function WidgetPreviewMock({
  companyName,
  goal,
  websiteUrl,
}: WidgetPreviewMockProps) {
  const goalMeta = ONBOARDING_GOALS.find((item) => item.id === goal) ?? ONBOARDING_GOALS[0];
  const host = websiteUrl ? safeHost(websiteUrl) : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-q-purple/15 bg-gradient-to-b from-card to-muted/20 shadow-lg shadow-q-purple/10">
      <div className="border-b bg-gradient-to-r from-q-cyan/10 via-q-purple/10 to-q-magenta/10 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-q-purple">
          Preview
        </p>
        <p className="font-display text-lg font-semibold">
          {companyName || "Your business"} assistant
        </p>
        {host && (
          <p className="text-xs text-muted-foreground">Trained for {host}</p>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-sm text-primary-foreground">
          {goalMeta.sampleQuestion}
        </div>
        <div className="flex max-w-[90%] gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-q-cyan to-q-purple text-white">
            <MessageCircle className="h-4 w-4" aria-hidden />
          </div>
          <div className="rounded-2xl rounded-bl-md border bg-card px-3 py-2 text-sm text-foreground">
            {goalMeta.sampleAnswer}
          </div>
        </div>
      </div>

      <div className="border-t px-4 py-2 text-center text-[11px] text-muted-foreground">
        Powered by Quimbly
      </div>
    </div>
  );
}

function safeHost(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
