import * as Sentry from "@sentry/nextjs";
import { scrubSentryEvent } from "./src/lib/telemetry/sentry";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.1,
    enabled: process.env.NODE_ENV === "production",
    beforeSend: scrubSentryEvent,
  });
}
