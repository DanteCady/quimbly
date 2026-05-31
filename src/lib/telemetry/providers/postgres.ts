import { createServiceClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";
import type { TelemetryProvider } from "@/lib/telemetry/provider";
import { sanitizeProperties } from "@/lib/telemetry/sanitize";

export const postgresProvider: TelemetryProvider = {
  async track(event) {
    try {
      const supabase = createServiceClient();
      const { error } = await supabase.from("analytics_events").insert({
        name: event.name,
        user_id: event.userId ?? null,
        chatbot_id: event.chatbotId ?? null,
        client_workspace_id: event.clientWorkspaceId ?? null,
        properties: sanitizeProperties(event.properties),
        source: event.source ?? "server",
      });

      if (error) {
        logger.warn("analytics_events insert failed", {
          name: event.name,
          error: error.message,
        });
      }
    } catch (err) {
      logger.warn("postgres telemetry provider failed", {
        name: event.name,
        err,
      });
    }
  },
};
