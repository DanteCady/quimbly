import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";
import { jsonError, requireAuth } from "@/lib/api-utils";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { normalizeLeadStatus } from "@/lib/lead-crm";

export async function GET(request: Request) {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const profile = await getProfile();
  if (!profile) return jsonError("Unauthorized", 401);

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) {
    return jsonError("Upgrade to Pro to export leads", 403);
  }

  const { searchParams } = new URL(request.url);
  const chatbotFilter = searchParams.get("chatbot")?.trim() || undefined;
  const clientFilter = searchParams.get("client")?.trim() || undefined;
  const statusFilter = searchParams.get("status")?.trim() || undefined;

  if ((clientFilter || statusFilter) && !plan.advancedLeadTools) {
    return jsonError("Filtered exports require an Agency plan", 403);
  }

  const supabase = await createClient();
  let chatbotIds: string[] | undefined;

  if (clientFilter) {
    const { data: bots } = await supabase
      .from("chatbots")
      .select("id")
      .eq("user_id", profile.id)
      .eq("client_workspace_id", clientFilter);

    chatbotIds = (bots ?? []).map((bot) => bot.id);
    if (chatbotIds.length === 0) {
      const csv = toCsv([], [
        "name",
        "email",
        "phone",
        "message",
        "chatbot",
        "client",
        "status",
        "source",
        "created_at",
      ]);
      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": 'attachment; filename="quimbly-leads.csv"',
        },
      });
    }
  }

  let query = supabase
    .from("leads")
    .select(
      "name, email, phone, message, source, status, notes, created_at, chatbots(name, client_workspaces(company_name, client_name))"
    )
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  if (chatbotFilter) {
    query = query.eq("chatbot_id", chatbotFilter);
  } else if (chatbotIds) {
    query = query.in("chatbot_id", chatbotIds);
  }

  if (statusFilter) {
    query = query.eq("status", normalizeLeadStatus(statusFilter));
  }

  const { data, error } = await query;
  if (error) return jsonError("Failed to export leads", 500);

  const rows = (data ?? []).map((lead) => {
    const chatbot = lead.chatbots as {
      name?: string;
      client_workspaces?:
        | { company_name: string | null; client_name: string }
        | null;
    } | null;
    const workspace = chatbot?.client_workspaces;

    return {
      name: lead.name,
      email: lead.email,
      phone: lead.phone ?? "",
      message: lead.message ?? "",
      chatbot: chatbot?.name ?? "",
      client:
        workspace?.company_name?.trim() ||
        workspace?.client_name?.trim() ||
        "",
      status: lead.status ?? "new",
      notes: plan.advancedLeadTools ? lead.notes ?? "" : "",
      source: lead.source,
      created_at: lead.created_at,
    };
  });

  const columns = plan.advancedLeadTools
    ? [
        "name",
        "email",
        "phone",
        "message",
        "chatbot",
        "client",
        "status",
        "notes",
        "source",
        "created_at",
      ]
    : ["name", "email", "phone", "message", "chatbot", "source", "created_at"];

  const csv = toCsv(rows, columns);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="quimbly-leads.csv"',
    },
  });
}
