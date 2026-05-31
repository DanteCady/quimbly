export function isTelemetryEnabled(): boolean {
  const flag = process.env.TELEMETRY_ENABLED;
  if (flag === "false" || flag === "0") return false;
  return true;
}

export function isTelemetryDebug(): boolean {
  return (
    process.env.TELEMETRY_DEBUG === "true" ||
    (process.env.NODE_ENV === "development" &&
      process.env.TELEMETRY_DEBUG !== "false")
  );
}

export function getPostHogHost(): string {
  return (
    process.env.POSTHOG_HOST ??
    process.env.NEXT_PUBLIC_POSTHOG_HOST ??
    "https://us.i.posthog.com"
  );
}
