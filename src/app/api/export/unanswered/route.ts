import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";
import { jsonError, requireAuth } from "@/lib/api-utils";

export async function GET() {
  const auth = await requireAuth();
  if (auth.response) return auth.response;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("unanswered_questions")
    .select("question, resolved, created_at, chatbots(name)")
    .eq("user_id", auth.user!.id)
    .order("created_at", { ascending: false });

  if (error) return jsonError("Failed to export unanswered questions", 500);

  const rows = (data ?? []).map((q) => ({
    question: q.question,
    resolved: q.resolved ? "yes" : "no",
    chatbot: (q.chatbots as { name?: string } | null)?.name ?? "",
    created_at: q.created_at,
  }));

  const csv = toCsv(rows, ["question", "chatbot", "resolved", "created_at"]);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": 'attachment; filename="quimbly-unanswered.csv"',
    },
  });
}
