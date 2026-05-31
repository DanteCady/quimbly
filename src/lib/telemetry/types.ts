import type { TelemetryEventName } from "@/lib/telemetry/events";

export type TelemetrySource = "dashboard" | "widget" | "api" | "server";

export interface TrackEventInput {
  name: TelemetryEventName;
  userId?: string;
  chatbotId?: string;
  clientWorkspaceId?: string;
  source?: TelemetrySource;
  properties?: Record<string, unknown>;
}

export interface PersistedAnalyticsEvent {
  name: TelemetryEventName;
  user_id?: string | null;
  chatbot_id?: string | null;
  client_workspace_id?: string | null;
  properties: Record<string, unknown>;
  source: TelemetrySource;
}
