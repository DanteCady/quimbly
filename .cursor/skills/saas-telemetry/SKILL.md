# SaaS telemetry skill (Quimbly)

Use this skill when instrumenting **product analytics**, **observability**, or **usage metering** in Quimbly.

---

## When to use

- Add event tracking for funnels (signup, onboarding, publish, upgrade)
- Wire or extend Sentry, OpenTelemetry, PostHog, Segment, or similar
- Design `usage_events` or analytics table schemas
- Build `/api/telemetry/*` routes
- Debug missing metrics, noisy errors, or PII leaks in telemetry
- Instrument `public/widget/quimbly.js` for errors/latency

---

## Stack reference (Quimbly)

| Tool | Config | Notes |
| --- | --- | --- |
| Sentry | `sentry.server.config.ts`, `sentry.client.config.ts`, `sentry.edge.config.ts` | `SENTRY_DSN`; tracesSampleRate 0.1 in prod |
| Instrumentation | `src/instrumentation.ts` | Next.js register hook |
| Usage DB | `usage_events` table, `src/services/usage.ts` | Billable messages; source of truth for limits |
| Agency rollups | `src/lib/agency.ts` | Joins usage via `chatbot_id` → `client_workspace_id` |
| Logger | `src/lib/logger.ts` | Structured server logs—use for ops, not product funnels |

---

## Event taxonomy template

Add to `src/lib/telemetry/events.ts`:

```typescript
export const TelemetryEvents = {
  signup_completed: "signup_completed",
  onboarding_step_completed: "onboarding_step_completed",
  chatbot_created: "chatbot_created",
  builder_step_viewed: "builder_step_viewed",
  chatbot_published: "chatbot_published",
  widget_conversation_started: "widget_conversation_started",
  lead_captured: "lead_captured",
  subscription_upgraded: "subscription_upgraded",
  client_workspace_created: "client_workspace_created",
} as const;

export type TelemetryEventName = (typeof TelemetryEvents)[keyof typeof TelemetryEvents];
```

Properties interface per event (discriminated union) keeps TypeScript honest.

---

## Provider abstraction

Support **noop** when keys are missing (local dev). Pattern:

```typescript
// src/lib/telemetry/provider.ts
export interface TelemetryProvider {
  track(event: { name: string; userId?: string; properties?: Record<string, unknown> }): Promise<void>;
  identify?(userId: string, traits: Record<string, unknown>): Promise<void>;
}

export function getTelemetryProvider(): TelemetryProvider {
  if (process.env.POSTHOG_API_KEY) return posthogProvider;
  if (process.env.SEGMENT_WRITE_KEY) return segmentProvider;
  return noopProvider;
}
```

Server-only secrets. Client uses public keys or server proxy route.

---

## Server track helper

```typescript
// src/lib/telemetry/track.ts
"use server"; // or plain server module imported by API routes

export async function trackEvent(input: {
  name: TelemetryEventName;
  userId?: string;
  properties?: Record<string, unknown>;
}) {
  try {
    const provider = getTelemetryProvider();
    await provider.track(input);
  } catch (err) {
    logger.warn("telemetry track failed", { name: input.name, err });
  }
}
```

Call from server actions and API routes **after** success paths.

---

## Client → server proxy (recommended)

Avoid exposing vendor secret keys in the browser:

```text
POST /api/telemetry/event
Body: { name, properties }
Auth: session required for dashboard; widget uses chatbotId + visitorId only
Rate limit: per IP / per user
```

Validate `name` against allowlist. Strip unknown keys. Max payload size 4KB.

---

## Sentry conventions

- **Tags**: `plan`, `route`, `chatbot_id`, `feature`
- **User**: `{ id: userId }` only—no email in Sentry user context unless ops explicitly needs it
- **Breadcrumbs**: navigation and API status codes—not message bodies
- Use `Sentry.withScope` in API catch blocks before `captureException`
- Widget: consider `Sentry.init` in embed with separate DSN or tunnel through Quimbly API

---

## usage_events schema

Existing columns: `user_id`, `chatbot_id`, `event_type`, `quantity`, `metadata`, `created_at`.

- **Billable chat messages**: `event_type: "message"` via `trackMessageUsage`
- **New event types**: add migration + document; keep `quantity` numeric for aggregation
- **metadata**: JSON for non-indexed dimensions (model, latency_ms)—avoid large blobs

Do not use `usage_events` for marketing page views—use product analytics provider or separate `analytics_events` table if volume is high.

---

## Optional analytics_events table (high volume)

When Postgres rollups are needed without a vendor:

```sql
CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  chatbot_id UUID REFERENCES chatbots(id) ON DELETE SET NULL,
  client_workspace_id UUID REFERENCES client_workspaces(id) ON DELETE SET NULL,
  properties JSONB NOT NULL DEFAULT '{}',
  source TEXT NOT NULL DEFAULT 'dashboard',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX analytics_events_name_created_idx ON analytics_events (name, created_at DESC);
```

RLS: users cannot read raw firehose; admin/service role only. Prefer vendor for exploratory analytics.

---

## Widget instrumentation

Public embed constraints:

- No auth cookies in third-party context
- Pass `chatbotId`, `visitorId`, `domain` (hostname only)
- Events: `widget_opened`, `widget_message_sent`, `widget_lead_submitted`, `widget_error`
- Beacon API or `fetch` to `/api/telemetry/widget` with CORS + chatbot allowlist check
- Never send full conversation text in telemetry

---

## Environment variables

```bash
# Observability
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=

# Product analytics (pick one)
POSTHOG_API_KEY=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
# or
SEGMENT_WRITE_KEY=

# Feature flags
TELEMETRY_ENABLED=true
TELEMETRY_DEBUG=false  # log events to console in dev
```

Document all vars in `.env.example` when adding.

---

## Verification checklist

- [ ] Event appears in vendor/debug sink with expected properties
- [ ] Failure in telemetry does not fail user action
- [ ] No secrets in client bundle
- [ ] Sentry issue in staging includes useful tags, not raw prompts
- [ ] `usage_events` count still matches chat API for message billing
- [ ] `npm run typecheck` passes

---

## Vendor selection guide

| Need | Prefer |
| --- | --- |
| Fast product analytics + funnels | PostHog (self-host or cloud) |
| Enterprise + many destinations | Segment |
| Errors + performance only | Sentry (already installed) |
| Full OTel stack | Grafana Cloud / Datadog + `@opentelemetry/sdk-node` |
| Minimal cost / full control | `analytics_events` table + Metabase |

Default recommendation for Quimbly unless user specifies otherwise: **Sentry** (ops) + **PostHog** (product) + **usage_events** (billing).
