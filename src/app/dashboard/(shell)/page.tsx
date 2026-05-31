import Link from "next/link";
import { Bot, FileText, MessageSquare, Users, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { getMonthlyMessageUsage } from "@/services/usage";
import { formatDateTime, formatNumber } from "@/lib/utils";
import { relationName } from "@/lib/supabase/helpers";
import { StatCard } from "@/components/dashboard/stat-card";
import { SetupChecklist } from "@/components/dashboard/setup-checklist";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AnalyticsOverview } from "@/components/dashboard/analytics-overview";

export default async function DashboardPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const plan = resolvePlan(planContextFromProfile(profile));

  const [
    chatbotsRes,
    leadsRes,
    templatesRes,
    licensesRes,
    conversationsRes,
    messagesUsed,
  ] = await Promise.all([
    supabase.from("chatbots").select("id, status").eq("user_id", profile.id),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
    plan.templates
      ? supabase.from("bot_templates").select("id", { count: "exact", head: true }).eq("owner_user_id", profile.id)
      : Promise.resolve({ count: 0 }),
    plan.licensing
      ? supabase.from("bot_template_licenses").select("id", { count: "exact", head: true }).eq("owner_user_id", profile.id).eq("status", "active")
      : Promise.resolve({ count: 0 }),
    supabase
      .from("conversations")
      .select("id, created_at, updated_at, chatbot_id, chatbots(name)")
      .eq("user_id", profile.id)
      .order("updated_at", { ascending: false })
      .limit(5),
    getMonthlyMessageUsage(profile.id),
  ]);

  const chatbots = chatbotsRes.data ?? [];
  const liveBots = chatbots.filter((b) => b.status === "live").length;

  const checklistItems = [
    {
      id: "chatbot",
      label: "Create your first chatbot",
      description: "Set up an AI assistant for your website",
      completed: chatbots.length > 0,
      href: "/dashboard/chatbots/new",
    },
    {
      id: "knowledge",
      label: "Add knowledge base content",
      description: "Help your bot answer questions accurately",
      completed: chatbots.some((b) => b.status === "live"),
      href: chatbots[0] ? `/dashboard/chatbots/${chatbots[0].id}/builder?step=2` : "/dashboard/chatbots/new",
    },
    {
      id: "embed",
      label: "Embed on your website",
      description: "Copy the embed code and go live",
      completed: liveBots > 0,
      href: chatbots[0] ? `/dashboard/chatbots/${chatbots[0].id}/embed` : "/dashboard/chatbots/new",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div data-tour="dashboard-welcome">
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back{profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
          </h2>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening with your chatbots today.
          </p>
        </div>
        <div className="flex gap-2" data-tour="new-chatbot">
          <Button variant="outline" asChild>
            <Link href="/dashboard/chatbots/new">
              <Bot className="mr-2 h-4 w-4" />
              New chatbot
            </Link>
          </Button>
          {plan.templates && (
            <Button asChild>
              <Link href="/dashboard/templates/new">
                <FileText className="mr-2 h-4 w-4" />
                New template
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-tour="dashboard-stats"
      >
        <StatCard
          title="Chatbots"
          value={`${chatbots.length}/${plan.chatbots}`}
          description={`${liveBots} live`}
          icon={Bot}
        />
        <StatCard
          title="Messages this month"
          value={formatNumber(messagesUsed)}
          description={`of ${formatNumber(plan.messagesPerMonth)} included`}
          icon={MessageSquare}
        />
        <StatCard
          title="Leads captured"
          value={leadsRes.count ?? 0}
          description={plan.leadCapture ? "All time" : "Upgrade to Pro for leads"}
          icon={Users}
        />
        <StatCard
          title="Plan"
          value={plan.name}
          description={plan.priceLabel}
          icon={Zap}
        />
      </div>

      {(plan.templates || plan.licensing) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {plan.templates && (
            <StatCard
              title="Templates"
              value={templatesRes.count ?? 0}
              description="Reusable bot templates"
              icon={FileText}
            />
          )}
          {plan.licensing && (
            <StatCard
              title="Active licenses"
              value={licensesRes.count ?? 0}
              description="Licensed to clients"
              icon={Users}
            />
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent conversations</CardTitle>
              <CardDescription>Latest activity across your chatbots</CardDescription>
            </CardHeader>
            <CardContent>
              {(conversationsRes.data ?? []).length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No conversations yet. Publish a chatbot to start receiving messages.
                </p>
              ) : (
                <div className="space-y-3">
                  {(conversationsRes.data ?? []).map((conv) => (
                      <Link
                        key={conv.id}
                        href={`/dashboard/conversations/${conv.id}`}
                        className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {relationName(conv.chatbots) ?? "Chatbot"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(conv.updated_at)}
                          </p>
                        </div>
                        <Badge variant="secondary">View</Badge>
                      </Link>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <SetupChecklist items={checklistItems} tourId="setup-checklist" />
      </div>

      <AnalyticsOverview
        userId={profile.id}
        messageLimit={plan.messagesPerMonth}
        messagesUsed={messagesUsed}
      />
    </div>
  );
}
