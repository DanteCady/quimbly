import type { SupabaseClient } from "@supabase/supabase-js";

export async function assertChatbotOwnership(
  supabase: SupabaseClient,
  chatbotId: string,
  userId: string
): Promise<void> {
  const { data, error } = await supabase
    .from("chatbots")
    .select("id")
    .eq("id", chatbotId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !data) {
    throw new Error("Chatbot not found");
  }
}
