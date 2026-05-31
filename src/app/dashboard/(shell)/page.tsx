import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { getAgencyRollup, getAgencyWorkspaces } from "@/lib/agency";
import { getMonthlyMessageUsage } from "@/services/usage";
import { AgencyDashboard } from "@/components/dashboard/agency/agency-dashboard";
import { SingleBusinessDashboard } from "@/components/dashboard/single-business-dashboard";

export default async function DashboardPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const plan = resolvePlan(planContextFromProfile(profile));

  if (plan.clientWorkspaces) {
    const [workspaces, messagesUsed] = await Promise.all([
      getAgencyWorkspaces(supabase, profile.id),
      getMonthlyMessageUsage(profile.id),
    ]);
    const rollup = await getAgencyRollup(
      supabase,
      profile.id,
      plan,
      messagesUsed
    );

    return (
      <AgencyDashboard
        profile={profile}
        rollup={rollup}
        workspaces={workspaces}
      />
    );
  }

  const [
    chatbotsRes,
    leadsRes,
    templatesRes,
    conversationsRes,
    messagesUsed,
  ] = await Promise.all([
    supabase.from("chatbots").select("id, status").eq("user_id", profile.id),
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id),
    plan.templates
      ? supabase
          .from("bot_templates")
          .select("id", { count: "exact", head: true })
          .eq("owner_user_id", profile.id)
      : Promise.resolve({ count: 0 }),
    supabase
      .from("conversations")
      .select("id, created_at, updated_at, chatbot_id, chatbots(name)")
      .eq("user_id", profile.id)
      .order("updated_at", { ascending: false })
      .limit(5),
    getMonthlyMessageUsage(profile.id),
  ]);

  return (
    <SingleBusinessDashboard
      profile={profile}
      plan={plan}
      chatbots={chatbotsRes.data ?? []}
      leadsCount={leadsRes.count ?? 0}
      templatesCount={templatesRes.count ?? 0}
      conversations={conversationsRes.data ?? []}
      messagesUsed={messagesUsed}
    />
  );
}
