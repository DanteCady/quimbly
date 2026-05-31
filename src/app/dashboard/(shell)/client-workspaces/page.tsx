import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ClientWorkspace } from "@/types/database";

export default async function ClientWorkspacesPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.clientWorkspaces) {
    redirect("/dashboard/billing?upgrade=agency");
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("client_workspaces")
    .select("*")
    .eq("owner_user_id", profile.id)
    .order("created_at", { ascending: false });

  const workspaces = (data ?? []) as ClientWorkspace[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Manage client workspaces for agency deployments.
        </p>
        <Button disabled>
          <Plus className="mr-2 h-4 w-4" />
          Add client (coming soon)
        </Button>
      </div>

      {workspaces.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No client workspaces"
          description="Create workspaces to organize chatbots and templates per client."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <Card key={ws.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{ws.client_name}</CardTitle>
                  <Badge
                    variant={ws.status === "active" ? "success" : "secondary"}
                  >
                    {ws.status}
                  </Badge>
                </div>
                <CardDescription>{ws.client_email}</CardDescription>
              </CardHeader>
              <CardContent>
                {ws.company_name && (
                  <p className="text-sm text-muted-foreground">{ws.company_name}</p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  Added {formatDate(ws.created_at)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Need help setting up agency workflows?{" "}
        <Link href="/dashboard/billing" className="text-primary hover:underline">
          Contact support
        </Link>
      </p>
    </div>
  );
}
