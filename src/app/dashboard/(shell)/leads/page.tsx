import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { normalizeLeadStatus } from "@/lib/lead-crm";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LeadsCrm, type LeadCrmRow } from "@/components/dashboard/leads-crm";
import { Users } from "lucide-react";
import type { Lead } from "@/types/database";

const PAGE_SIZE = 12;

function clientLabel(
  workspace:
    | { company_name: string | null; client_name: string }
    | null
    | undefined
) {
  if (!workspace) return null;
  return workspace.company_name?.trim() || workspace.client_name?.trim() || null;
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    chatbot?: string;
    client?: string;
    status?: string;
  }>;
}) {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) {
    return (
      <div className="rounded-xl border bg-muted/30 p-8 text-center">
        <h3 className="text-lg font-semibold">Lead capture</h3>
        <p className="mt-2 text-muted-foreground">
          Upgrade to Pro or higher to capture and manage leads.
        </p>
        <Link
          href="/dashboard/billing"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          View plans
        </Link>
      </div>
    );
  }

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const chatbotFilter = params.chatbot?.trim() || undefined;
  const clientFilter = plan.advancedLeadTools
    ? params.client?.trim() || undefined
    : undefined;
  const statusFilter = plan.advancedLeadTools
    ? params.status?.trim() || undefined
    : undefined;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();

  let clientChatbotIds: string[] | undefined;
  if (clientFilter) {
    const { data: bots } = await supabase
      .from("chatbots")
      .select("id")
      .eq("user_id", profile.id)
      .eq("client_workspace_id", clientFilter);
    clientChatbotIds = (bots ?? []).map((bot) => bot.id);
  }

  const [{ data: chatbots }, workspacesRes, leadsQuery] = await Promise.all([
    supabase
      .from("chatbots")
      .select("id, name")
      .eq("user_id", profile.id)
      .order("name"),
    plan.advancedLeadTools
      ? supabase
          .from("client_workspaces")
          .select("id, company_name, client_name")
          .eq("owner_user_id", profile.id)
          .order("company_name", { ascending: true })
      : Promise.resolve({ data: [] }),
    (() => {
      if (clientFilter && clientChatbotIds?.length === 0) {
        return Promise.resolve({ data: [], count: 0 });
      }

      let query = supabase
        .from("leads")
        .select(
          "*, chatbots(name, client_workspaces(company_name, client_name))",
          { count: "exact" }
        )
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false });

      if (chatbotFilter) {
        query = query.eq("chatbot_id", chatbotFilter);
      } else if (clientChatbotIds) {
        query = query.in("chatbot_id", clientChatbotIds);
      }

      if (statusFilter) {
        query = query.eq("status", normalizeLeadStatus(statusFilter));
      }

      return query.range(from, to);
    })(),
  ]);

  const { data, count } = leadsQuery;
  const totalCount = count ?? 0;

  const leads: LeadCrmRow[] = (data ?? []).map((row) => {
    const lead = row as Lead & {
      chatbots:
        | {
            name: string;
            client_workspaces?: {
              company_name: string | null;
              client_name: string;
            } | null;
          }
        | {
            name: string;
            client_workspaces?: {
              company_name: string | null;
              client_name: string;
            } | null;
          }[]
        | null;
    };

    const chatbot = Array.isArray(lead.chatbots)
      ? lead.chatbots[0]
      : lead.chatbots;

    return {
      ...lead,
      status: lead.status ?? "new",
      notes: lead.notes ?? null,
      chatbotName: chatbot?.name ?? "—",
      clientName: clientLabel(chatbot?.client_workspaces),
    };
  });

  const workspaces = (workspacesRes.data ?? []).map((workspace) => ({
    id: workspace.id,
    label:
      workspace.company_name?.trim() ||
      workspace.client_name?.trim() ||
      "Client",
  }));

  if (totalCount === 0 && !chatbotFilter && !clientFilter && !statusFilter) {
    return (
      <EmptyState
        icon={Users}
        title="No leads yet"
        description="Enable lead capture on your chatbots to start collecting contact information."
        actionLabel="Manage chatbots"
        actionHref="/dashboard/chatbots"
      />
    );
  }

  return (
    <LeadsCrm
      leads={leads}
      chatbots={chatbots ?? []}
      workspaces={workspaces}
      totalCount={totalCount}
      page={page}
      pageSize={PAGE_SIZE}
      chatbotFilter={chatbotFilter}
      clientFilter={clientFilter}
      statusFilter={statusFilter}
      advancedLeadTools={plan.advancedLeadTools}
    />
  );
}
