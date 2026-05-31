import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { relationName } from "@/lib/supabase/helpers";
import { EmptyState } from "@/components/dashboard/empty-state";
import { LeadsCrm, type LeadCrmRow } from "@/components/dashboard/leads-crm";
import { Users } from "lucide-react";
import type { Lead } from "@/types/database";

const PAGE_SIZE = 12;

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; chatbot?: string }>;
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
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();

  const [{ data: chatbots }, leadsQuery] = await Promise.all([
    supabase
      .from("chatbots")
      .select("id, name")
      .eq("user_id", profile.id)
      .order("name"),
    (() => {
      let query = supabase
        .from("leads")
        .select("*, chatbots(name)", { count: "exact" })
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false });

      if (chatbotFilter) {
        query = query.eq("chatbot_id", chatbotFilter);
      }

      return query.range(from, to);
    })(),
  ]);

  const { data, count } = leadsQuery;
  const totalCount = count ?? 0;

  const leads: LeadCrmRow[] = (data ?? []).map((row) => {
    const lead = row as Lead & {
      chatbots: { name: string } | { name: string }[] | null;
    };
    return {
      ...lead,
      chatbotName: relationName(lead.chatbots) ?? "—",
    };
  });

  if (totalCount === 0 && !chatbotFilter) {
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
      totalCount={totalCount}
      page={page}
      pageSize={PAGE_SIZE}
      chatbotFilter={chatbotFilter}
    />
  );
}
