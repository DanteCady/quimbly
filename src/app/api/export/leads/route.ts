import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";
import { jsonError, requireAuth } from "@/lib/api-utils";

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("name, email, phone, message, source, created_at, chatbots(name)")
    .eq("user_id", auth.user!.id)
    .order("created_at", { ascending: false });

  if (error) return jsonError("Failed to export leads", 500);

  const rows = (data ?? []).map((lead) => ({
    name: lead.name,
    email: lead.email,
    phone: lead.phone ?? "",
    message: lead.message ?? "",
    source: lead.source,
    chatbot: (lead.chatbots as { name?: string } | null)?.name ?? "",
    created_at: lead.created_at,
  }));

  const csv = toCsv(rows, ["name", "email", "phone", "message", "chatbot", "source", "created_at"]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="quimbly-leads.csv"',
    },
  });
}
