export const TelemetryEvents = {
  signup_completed: "signup_completed",
  onboarding_step_completed: "onboarding_step_completed",
  onboarding_completed: "onboarding_completed",
  chatbot_created: "chatbot_created",
  builder_step_viewed: "builder_step_viewed",
  chatbot_published: "chatbot_published",
  widget_opened: "widget_opened",
  widget_conversation_started: "widget_conversation_started",
  widget_error: "widget_error",
  lead_captured: "lead_captured",
  subscription_upgraded: "subscription_upgraded",
  client_workspace_created: "client_workspace_created",
} as const;

export type TelemetryEventName =
  (typeof TelemetryEvents)[keyof typeof TelemetryEvents];

export const DASHBOARD_CLIENT_EVENTS = [
  TelemetryEvents.builder_step_viewed,
] as const satisfies readonly TelemetryEventName[];

export const WIDGET_EVENTS = [
  TelemetryEvents.widget_opened,
  TelemetryEvents.widget_error,
] as const satisfies readonly TelemetryEventName[];

export const SERVER_EVENTS = [
  TelemetryEvents.signup_completed,
  TelemetryEvents.onboarding_step_completed,
  TelemetryEvents.onboarding_completed,
  TelemetryEvents.chatbot_created,
  TelemetryEvents.chatbot_published,
  TelemetryEvents.widget_conversation_started,
  TelemetryEvents.lead_captured,
  TelemetryEvents.subscription_upgraded,
  TelemetryEvents.client_workspace_created,
] as const satisfies readonly TelemetryEventName[];

export function isDashboardClientEvent(
  name: string
): name is (typeof DASHBOARD_CLIENT_EVENTS)[number] {
  return (DASHBOARD_CLIENT_EVENTS as readonly string[]).includes(name);
}

export function isWidgetEvent(
  name: string
): name is (typeof WIDGET_EVENTS)[number] {
  return (WIDGET_EVENTS as readonly string[]).includes(name);
}

export function isTelemetryEventName(name: string): name is TelemetryEventName {
  return Object.values(TelemetryEvents).includes(name as TelemetryEventName);
}
