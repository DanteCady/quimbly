import Link from "next/link";
import { Bot, Building2, MessageSquare, Users, Wallet } from "lucide-react";
import type { AgencyRollup } from "@/lib/agency";
import { formatRetainer } from "@/lib/agency";
import { formatNumber } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface AgencyOverviewProps {
  rollup: AgencyRollup;
}

export function AgencyOverview({ rollup }: AgencyOverviewProps) {
  const usagePercent = Math.min(
    100,
    Math.round((rollup.messagesUsed / rollup.plan.messagesPerMonth) * 100)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Clients"
          value={rollup.clientCount}
          description={`${rollup.activeClientCount} active`}
          icon={Building2}
        />
        <StatCard
          title="Live chatbots"
          value={`${rollup.liveBotCount}/${rollup.botCount}`}
          description="Across all clients"
          icon={Bot}
        />
        <StatCard
          title="Messages this month"
          value={formatNumber(rollup.messagesMtd)}
          description={`${formatNumber(rollup.messagesUsed)} on your plan`}
          icon={MessageSquare}
        />
        <StatCard
          title="Leads this month"
          value={rollup.leadsMtd}
          description={`${rollup.conversationsMtd} conversations`}
          icon={Users}
          href="/dashboard/leads"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gradient-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Plan usage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold">
                {formatNumber(rollup.messagesUsed)}
              </span>
              <span className="text-sm text-muted-foreground">
                of {formatNumber(rollup.plan.messagesPerMonth)} messages
              </span>
            </div>
            <Progress value={usagePercent} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {rollup.plan.name} plan · {usagePercent}% used this month
            </p>
          </CardContent>
        </Card>

        <Card className="gradient-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monthly retainers
            </CardTitle>
            <div className="rounded-md bg-primary/10 p-2">
              <Wallet className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatRetainer(rollup.totalRetainer)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Total you charge clients (display only — not billed in Quimbly)
            </p>
            <Link
              href="/dashboard/clients"
              className="mt-3 inline-block text-xs font-medium text-primary hover:underline"
            >
              Manage clients →
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
