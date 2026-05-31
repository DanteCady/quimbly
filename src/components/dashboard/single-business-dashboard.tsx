import Link from "next/link";
import { Bot, FileText, MessageSquare, Users, Zap } from "lucide-react";
import type { Profile } from "@/types/database";
import type { PlanConfig } from "@/lib/plans";
import { formatNumber } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { SetupChecklist } from "@/components/dashboard/setup-checklist";
import { Button } from "@/components/ui/button";
import { AnalyticsOverview } from "@/components/dashboard/analytics-overview";
import { RecentConversationsCard } from "@/components/dashboard/recent-conversations-card";

interface SingleBusinessDashboardProps {
  profile: Profile;
  plan: PlanConfig;
  chatbots: { id: string; status: string }[];
  leadsCount: number;
  templatesCount: number;
  conversations: {
    id: string;
    created_at: string;
    updated_at: string;
    chatbot_id: string;
    chatbots: { name: string } | { name: string }[] | null;
  }[];
  messagesUsed: number;
}

export function SingleBusinessDashboard({
  profile,
  plan,
  chatbots,
  leadsCount,
  templatesCount,
  conversations,
  messagesUsed,
}: SingleBusinessDashboardProps) {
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
      href: chatbots[0]
        ? `/dashboard/chatbots/${chatbots[0].id}/builder?step=2`
        : "/dashboard/chatbots/new",
    },
    {
      id: "embed",
      label: "Embed on your website",
      description: "Copy the embed code and go live",
      completed: liveBots > 0,
      href: chatbots[0]
        ? `/dashboard/chatbots/${chatbots[0].id}/embed`
        : "/dashboard/chatbots/new",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div data-tour="dashboard-welcome">
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back
            {profile.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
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
          value={leadsCount}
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

      {plan.templates && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            title="Templates"
            value={templatesCount}
            description="Reusable bot templates"
            icon={FileText}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
        <div className="lg:col-span-2">
          <RecentConversationsCard
            conversations={conversations}
            chatbotCount={chatbots.length}
            liveBotCount={liveBots}
            firstChatbotId={chatbots[0]?.id}
          />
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
