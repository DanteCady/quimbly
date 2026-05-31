import { isTelemetryEnabled } from "@/lib/telemetry/config";
import {
  composeProviders,
  noopProvider,
  type TelemetryProvider,
} from "@/lib/telemetry/provider";
import { debugProvider } from "@/lib/telemetry/providers/debug";
import { postgresProvider } from "@/lib/telemetry/providers/postgres";
import { posthogProvider } from "@/lib/telemetry/providers/posthog";

let cached: TelemetryProvider | null = null;

export function getTelemetryProvider(): TelemetryProvider {
  if (cached) return cached;

  if (!isTelemetryEnabled()) {
    cached = noopProvider;
    return cached;
  }

  const providers: TelemetryProvider[] = [postgresProvider, debugProvider];

  if (process.env.POSTHOG_API_KEY) {
    providers.push(posthogProvider);
  }

  cached = composeProviders(providers);
  return cached;
}

export function resetTelemetryProviderForTests() {
  cached = null;
}
