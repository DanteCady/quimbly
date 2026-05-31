import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { getAgencyWorkspaces } from "@/lib/agency";
import { AddClientButton } from "@/components/dashboard/agency/add-client-button";
import { ClientDirectoryTable } from "@/components/dashboard/agency/client-directory-table";
import { EmptyState } from "@/components/dashboard/empty-state";

export default async function ClientsPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.clientWorkspaces) {
    redirect("/dashboard/billing?upgrade=agency");
  }

  const supabase = await createClient();
  const workspaces = await getAgencyWorkspaces(supabase, profile.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Clients</h2>
          <p className="text-muted-foreground">
            Companies you operate on Quimbly — clients never need their own
            account.
          </p>
        </div>
        <AddClientButton />
      </div>

      {workspaces.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No clients yet"
          description="Add a client workspace to organize chatbots, track usage, and record monthly retainers."
        />
      ) : (
        <ClientDirectoryTable workspaces={workspaces} />
      )}

      <p className="text-center text-sm text-muted-foreground">
        Need help with agency workflows?{" "}
        <Link href="/dashboard/billing" className="text-primary hover:underline">
          Contact support
        </Link>
      </p>
    </div>
  );
}
