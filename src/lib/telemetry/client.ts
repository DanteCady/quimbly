"use client";

import type { TelemetryEventName } from "@/lib/telemetry/events";

interface ClientTrackInput {
  name: TelemetryEventName;
  chatbotId?: string;
  clientWorkspaceId?: string;
  properties?: Record<string, unknown>;
}

export async function trackClientEvent(input: ClientTrackInput): Promise<void> {
  try {
    await fetch("/api/telemetry/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      keepalive: true,
    });
  } catch {
    // Fire-and-forget — analytics must not affect UX.
  }
}
