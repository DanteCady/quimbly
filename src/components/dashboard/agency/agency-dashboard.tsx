import Link from "next/link";
import { Building2 } from "lucide-react";
import type { Profile } from "@/types/database";
import type { AgencyRollup, AgencyWorkspaceRow } from "@/lib/agency";
import { AgencyOverview } from "@/components/dashboard/agency/agency-overview";
import { ClientDirectoryTable } from "@/components/dashboard/agency/client-directory-table";
import { AddClientButton } from "@/components/dashboard/agency/add-client-button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AgencyDashboardProps {
  profile: Profile;
  rollup: AgencyRollup;
  workspaces: AgencyWorkspaceRow[];
}

export function AgencyDashboard({
  profile,
  rollup,
  workspaces,
}: AgencyDashboardProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Agency overview
            {profile.full_name ? ` — ${profile.full_name.split(" ")[0]}` : ""}
          </h2>
          <p className="text-muted-foreground">
            Manage clients, chatbots, and usage from one place.
          </p>
        </div>
        <AddClientButton />
      </div>

      <AgencyOverview rollup={rollup} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Clients</CardTitle>
            <CardDescription>
              Usage and retainers across your client portfolio.
            </CardDescription>
          </div>
          {workspaces.length > 0 ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/clients">View all</Link>
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          {workspaces.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="Add your first client"
              description="Create a client workspace to organize chatbots and track usage per company."
              actionLabel="Add client"
              actionHref="/dashboard/clients"
            />
          ) : (
            <ClientDirectoryTable workspaces={workspaces} compact />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
