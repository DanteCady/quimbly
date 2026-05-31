import { logger } from "@/lib/logger";
import { getTelemetryProvider } from "@/lib/telemetry/get-provider";
import { sanitizeProperties } from "@/lib/telemetry/sanitize";
import type { TrackEventInput } from "@/lib/telemetry/types";

export async function trackEvent(input: TrackEventInput): Promise<void> {
  try {
    const provider = getTelemetryProvider();
    await provider.track({
      ...input,
      properties: sanitizeProperties(input.properties),
      source: input.source ?? "server",
    });
  } catch (err) {
    logger.warn("telemetry track failed", { name: input.name, err });
  }
}

export function trackEventFireAndForget(input: TrackEventInput): void {
  void trackEvent(input);
}
