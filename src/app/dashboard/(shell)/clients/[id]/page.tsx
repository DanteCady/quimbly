import Link from "next/link";
import { notFound } from "next/navigation";
import { Bot } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { getAgencyRollup, getWorkspaceDetail } from "@/lib/agency";
import { getMonthlyMessageUsage } from "@/services/usage";
import { formatDate } from "@/lib/utils";
import { relationName } from "@/lib/supabase/helpers";
import { ClientDetailHeader } from "@/components/dashboard/agency/client-detail-header";
import { ClientUsageCard } from "@/components/dashboard/agency/client-usage-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.clientWorkspaces) notFound();

  const supabase = await createClient();
  const [workspace, messagesUsed] = await Promise.all([
    getWorkspaceDetail(supabase, id, profile.id),
    getMonthlyMessageUsage(profile.id),
  ]);

  if (!workspace) notFound();

  const rollup = await getAgencyRollup(supabase, profile.id, plan, messagesUsed);

  return (
    <div className="space-y-8">
      <ClientDetailHeader workspace={workspace} />

      <ClientUsageCard
        workspace={workspace}
        agencyMessagesMtd={rollup.messagesMtd}
        planMessageLimit={plan.messagesPerMonth}
      />

      <Card>
        <CardHeader>
          <CardTitle>Chatbots</CardTitle>
          <CardDescription>
            Bots assigned to this client workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {workspace.chatbots.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No chatbots linked to this client yet.
              </p>
              <Button size="sm" asChild>
                <Link href={`/dashboard/chatbots/new?client=${workspace.id}`}>
                  <Bot className="mr-2 h-4 w-4" />
                  Create chatbot
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y">
              {workspace.chatbots.map((bot) => (
                <li
                  key={bot.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <Link
                      href={`/dashboard/chatbots/${bot.id}`}
                      className="font-medium hover:text-primary hover:underline"
                    >
                      {bot.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      Added {formatDate(bot.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {bot.lead_capture_enabled ? (
                      <Badge variant="secondary">Lead capture</Badge>
                    ) : null}
                    <Badge variant={bot.status === "live" ? "success" : "secondary"}>
                      {bot.status}
                    </Badge>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/dashboard/chatbots/${bot.id}/builder`}>
                        Edit
                      </Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent leads</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/leads?client=${workspace.id}`}>
                View all
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {workspace.recentLeads.length === 0 ? (
              <p className="text-sm text-muted-foreground">No leads yet.</p>
            ) : (
              <ul className="space-y-3">
                {workspace.recentLeads.map((lead) => (
                  <li key={lead.id} className="text-sm">
                    <Link
                      href={`/dashboard/leads?client=${workspace.id}`}
                      className="font-medium hover:text-primary hover:underline"
                    >
                      {lead.name}
                    </Link>
                    <p className="text-muted-foreground">{lead.email}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(lead.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent conversations</CardTitle>
          </CardHeader>
          <CardContent>
            {workspace.recentConversations.length === 0 ? (
              <p className="text-sm text-muted-foreground">No conversations yet.</p>
            ) : (
              <ul className="space-y-3">
                {workspace.recentConversations.map((conv) => (
                  <li key={conv.id} className="text-sm">
                    <Link
                      href={`/dashboard/conversations/${conv.id}`}
                      className="font-medium hover:text-primary hover:underline"
                    >
                      {relationName(conv.chatbots) ?? "Conversation"}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      Updated {formatDate(conv.updated_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
