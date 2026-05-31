import { z } from "zod";
import {
  DASHBOARD_CLIENT_EVENTS,
  WIDGET_EVENTS,
} from "@/lib/telemetry/events";

export const dashboardTelemetrySchema = z.object({
  name: z.enum(DASHBOARD_CLIENT_EVENTS),
  chatbotId: z.string().uuid().optional(),
  clientWorkspaceId: z.string().uuid().optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
});

export const widgetTelemetrySchema = z.object({
  name: z.enum(WIDGET_EVENTS),
  chatbotId: z.string().uuid(),
  visitorId: z.string().min(1).max(128),
  properties: z.record(z.string(), z.unknown()).optional(),
});

export type DashboardTelemetryBody = z.infer<typeof dashboardTelemetrySchema>;
export type WidgetTelemetryBody = z.infer<typeof widgetTelemetrySchema>;
