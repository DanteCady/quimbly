import { getPostHogHost } from "@/lib/telemetry/config";
import { logger } from "@/lib/logger";
import type { TelemetryProvider } from "@/lib/telemetry/provider";
import { sanitizeProperties } from "@/lib/telemetry/sanitize";

function getPostHogApiKey(): string | null {
  return process.env.POSTHOG_API_KEY ?? null;
}

export const posthogProvider: TelemetryProvider = {
  async track(event) {
    const apiKey = getPostHogApiKey();
    if (!apiKey) return;

    const distinctId = event.userId ?? event.chatbotId ?? "anonymous";
    const host = getPostHogHost().replace(/\/$/, "");

    try {
      const response = await fetch(`${host}/capture/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: apiKey,
          event: event.name,
          distinct_id: distinctId,
          properties: {
            ...sanitizeProperties(event.properties),
            source: event.source ?? "server",
            chatbot_id: event.chatbotId,
            client_workspace_id: event.clientWorkspaceId,
            $lib: "quimbly-server",
          },
        }),
      });

      if (!response.ok) {
        logger.warn("PostHog capture failed", {
          name: event.name,
          status: response.status,
        });
      }
    } catch (err) {
      logger.warn("PostHog capture error", { name: event.name, err });
    }
  },
};
