import type { TrackEventInput } from "@/lib/telemetry/types";

export interface TelemetryProvider {
  track(event: TrackEventInput): Promise<void>;
}

export const noopProvider: TelemetryProvider = {
  async track() {},
};

export function composeProviders(
  providers: TelemetryProvider[]
): TelemetryProvider {
  return {
    async track(event) {
      await Promise.allSettled(providers.map((provider) => provider.track(event)));
    },
  };
}
