import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/admin";
import { getProfile } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin";
import { formatNumber } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminPage() {
  const profile = await getProfile();
  if (!profile || !isAdminEmail(profile.email)) {
    redirect("/dashboard");
  }

  const admin = createServiceClient();
  const [users, chatbots, messages, leads] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin.from("chatbots").select("id", { count: "exact", head: true }),
    admin.from("usage_events").select("id", { count: "exact", head: true }).eq("event_type", "message"),
    admin.from("leads").select("id", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Total users", value: users.count ?? 0 },
    { label: "Total chatbots", value: chatbots.count ?? 0 },
    { label: "Total messages", value: messages.count ?? 0 },
    { label: "Total leads", value: leads.count ?? 0 },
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

        <Card>
          <CardHeader>
            <CardTitle>Observability</CardTitle>
            <CardDescription>
              Connect Sentry and PostHog via environment variables for production monitoring.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>SENTRY_DSN — error tracking placeholder</p>
            <p>NEXT_PUBLIC_POSTHOG_KEY — product analytics placeholder</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
