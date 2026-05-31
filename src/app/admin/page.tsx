import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import { getProfile } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { isTelemetryEnabled, isTelemetryDebug } from "@/lib/telemetry/config";
import { formatNumber } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function telemetryStatusLabel(): string {
  if (!isTelemetryEnabled()) return "Disabled";
  if (process.env.POSTHOG_API_KEY) return "Postgres + PostHog";
  if (process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN) {
    return "Postgres + Sentry";
  }
  return "Postgres only";
}

export default async function AdminPage() {
  const profile = await getProfile();
  if (!profile || !isAdminEmail(profile.email)) {
    redirect("/dashboard");
  }

  const admin = createServiceClient();
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [users, chatbots, messages, leads, signups, publishes, analyticsTotal] =
    await Promise.all([
      admin.from("profiles").select("id", { count: "exact", head: true }),
      admin.from("chatbots").select("id", { count: "exact", head: true }),
      admin
        .from("usage_events")
        .select("id", { count: "exact", head: true })
        .eq("event_type", "message"),
      admin.from("leads").select("id", { count: "exact", head: true }),
      admin
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("name", "signup_completed")
        .gte("created_at", startOfMonth.toISOString()),
      admin
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("name", "chatbot_published")
        .gte("created_at", startOfMonth.toISOString()),
      admin.from("analytics_events").select("id", { count: "exact", head: true }),
    ]);

  const stats = [
    { label: "Total users", value: users.count ?? 0 },
    { label: "Total chatbots", value: chatbots.count ?? 0 },
    { label: "Total messages", value: messages.count ?? 0 },
    { label: "Total leads", value: leads.count ?? 0 },
  ];

  const funnelStats = [
    { label: "Signups (MTD)", value: signups.count ?? 0 },
    { label: "Publishes (MTD)", value: publishes.count ?? 0 },
    { label: "Analytics events", value: analyticsTotal.count ?? 0 },
  ];

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <p className="text-sm text-muted-foreground">Internal</p>
          <h1 className="text-2xl font-bold">Quimbly Admin</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label}>
              <CardHeader className="pb-2">
                <CardDescription>{s.label}</CardDescription>
                <CardTitle className="text-3xl">{formatNumber(s.value)}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {funnelStats.map((s) => (
            <Card key={s.label}>
              <CardHeader className="pb-2">
                <CardDescription>{s.label}</CardDescription>
                <CardTitle className="text-3xl">{formatNumber(s.value)}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Observability</CardTitle>
            <CardDescription>
              Product events persist to analytics_events; optional PostHog and Sentry
              via environment variables.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Status: {telemetryStatusLabel()}</p>
            <p>Debug logging: {isTelemetryDebug() ? "On" : "Off"}</p>
            <p>SENTRY_DSN / NEXT_PUBLIC_SENTRY_DSN — error tracking</p>
            <p>POSTHOG_API_KEY — server-side product analytics</p>
            <p>TELEMETRY_ENABLED — set false to disable all product telemetry</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
