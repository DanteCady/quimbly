import type { WorkspaceDetail } from "@/lib/agency";
import { formatRetainer } from "@/lib/agency";
import { formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ClientUsageCardProps {
  workspace: WorkspaceDetail;
  agencyMessagesMtd: number;
  planMessageLimit: number;
}

export function ClientUsageCard({
  workspace,
  agencyMessagesMtd,
  planMessageLimit,
}: ClientUsageCardProps) {
  const sharePercent =
    agencyMessagesMtd > 0
      ? Math.round((workspace.messagesMtd / agencyMessagesMtd) * 100)
      : 0;
  const planSharePercent = Math.min(
    100,
    Math.round((workspace.messagesMtd / planMessageLimit) * 100)
  );

  return (
    <Card className="gradient-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Usage this month
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-2xl font-bold">
              {formatNumber(workspace.messagesMtd)}
            </p>
            <p className="text-xs text-muted-foreground">Messages</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{workspace.leadsMtd}</p>
            <p className="text-xs text-muted-foreground">Leads</p>
          </div>
          <div>
            <p className="text-2xl font-bold">
              {formatRetainer(workspace.monthly_retainer)}
            </p>
            <p className="text-xs text-muted-foreground">Monthly retainer</p>
          </div>
        </div>

        {agencyMessagesMtd > 0 ? (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Share of agency message volume</span>
              <span>{sharePercent}%</span>
            </div>
            <Progress value={sharePercent} className="h-2" />
          </div>
        ) : null}

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Share of plan limit</span>
            <span>{planSharePercent}%</span>
          </div>
          <Progress value={planSharePercent} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}
