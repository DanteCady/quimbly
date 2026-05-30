import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";
import { jsonError, requireAuth } from "@/lib/api-utils";

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("id, visitor_id, source, created_at, updated_at, chatbots(name)")
    .eq("user_id", auth.user!.id)
    .order("updated_at", { ascending: false });

  if (error) return jsonError("Failed to export conversations", 500);

  const rows = (data ?? []).map((conv) => ({
    id: conv.id,
    visitor_id: conv.visitor_id,
    source: conv.source,
    chatbot: (conv.chatbots as { name?: string } | null)?.name ?? "",
    created_at: conv.created_at,
    updated_at: conv.updated_at,
  }));

  const csv = toCsv(rows, ["id", "chatbot", "visitor_id", "source", "created_at", "updated_at"]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="quimbly-conversations.csv"',
    },
  });
}
