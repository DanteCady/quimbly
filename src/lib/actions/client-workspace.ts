"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile } from "@/lib/plans";
import { enforceClientWorkspaceAccess } from "@/services/plan-enforcement";
import { TelemetryEvents } from "@/lib/telemetry/events";
import { trackEventFireAndForget } from "@/lib/telemetry/track";

export interface ClientWorkspaceInput {
  client_name: string;
  client_email: string;
  company_name?: string;
  monthly_retainer?: number | null;
  notes?: string;
  status?: "active" | "inactive";
}

export async function createClientWorkspace(data: ClientWorkspaceInput) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const context = planContextFromProfile(profile);
  enforceClientWorkspaceAccess(context);

  const supabase = await createClient();
  const { data: workspace, error } = await supabase
    .from("client_workspaces")
    .insert({
      owner_user_id: profile.id,
      client_name: data.client_name.trim(),
      client_email: data.client_email.trim(),
      company_name: data.company_name?.trim() || null,
      monthly_retainer: data.monthly_retainer ?? null,
      notes: data.notes?.trim() || null,
      status: data.status ?? "active",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  trackEventFireAndForget({
    name: TelemetryEvents.client_workspace_created,
    userId: profile.id,
    clientWorkspaceId: workspace.id,
    source: "dashboard",
    properties: { plan: context.plan },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/clients");
  return workspace.id;
}

export async function updateClientWorkspace(
  id: string,
  data: ClientWorkspaceInput
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  enforceClientWorkspaceAccess(planContextFromProfile(profile));

  const supabase = await createClient();
  const { error } = await supabase
    .from("client_workspaces")
    .update({
      client_name: data.client_name.trim(),
      client_email: data.client_email.trim(),
      company_name: data.company_name?.trim() || null,
      monthly_retainer: data.monthly_retainer ?? null,
      notes: data.notes?.trim() || null,
      status: data.status ?? "active",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("owner_user_id", profile.id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/clients");
  revalidatePath(`/dashboard/clients/${id}`);
}

export async function archiveClientWorkspace(id: string) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  enforceClientWorkspaceAccess(planContextFromProfile(profile));

  const supabase = await createClient();
  const { error } = await supabase
    .from("client_workspaces")
    .update({
      status: "inactive",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("owner_user_id", profile.id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/clients");
  revalidatePath(`/dashboard/clients/${id}`);
}
