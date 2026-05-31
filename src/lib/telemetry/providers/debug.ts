import { isTelemetryDebug } from "@/lib/telemetry/config";
import type { TelemetryProvider } from "@/lib/telemetry/provider";
import { logger } from "@/lib/logger";

export const debugProvider: TelemetryProvider = {
  async track(event) {
    if (!isTelemetryDebug()) return;
    logger.info("telemetry event", {
      name: event.name,
      userId: event.userId,
      chatbotId: event.chatbotId,
      source: event.source,
      properties: event.properties,
    });
  },
};
