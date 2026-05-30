import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { chatbotUpdateSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function getOwnedChatbot(id: string, userId: string, supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"]) {
  const { data, error } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const chatbot = await getOwnedChatbot(id, auth.user!.id, auth.supabase);

    if (!chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    return jsonOk(chatbot);
  } catch (err) {
    logger.error("Chatbot GET failed", err);
    return jsonError("Failed to fetch chatbot", 500);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const existing = await getOwnedChatbot(id, auth.user!.id, auth.supabase);

    if (!existing) {
      return jsonError("Chatbot not found", 404);
    }

    const { data, error } = await parseJsonBody(request, chatbotUpdateSchema);
    if (error) return error;

    const updates = {
      ...data,
      website_url: data.website_url === "" ? null : data.website_url,
      escalation_email:
        data.escalation_email === "" ? null : data.escalation_email,
      updated_at: new Date().toISOString(),
    };

    const { data: chatbot, error: updateError } = await auth.supabase
      .from("chatbots")
      .update(updates)
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .select("*")
      .single();

    if (updateError || !chatbot) {
      logger.error("Chatbot update failed", updateError);
      return jsonError("Failed to update chatbot", 500);
    }

    return jsonOk(chatbot);
  } catch (err) {
    logger.error("Chatbot PATCH failed", err);
    return jsonError("Failed to update chatbot", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const existing = await getOwnedChatbot(id, auth.user!.id, auth.supabase);

    if (!existing) {
      return jsonError("Chatbot not found", 404);
    }

    const { error: deleteError } = await auth.supabase
      .from("chatbots")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user!.id);

    if (deleteError) {
      logger.error("Chatbot delete failed", deleteError);
      return jsonError("Failed to delete chatbot", 500);
    }

    return jsonOk({ deleted: true });
  } catch (err) {
    logger.error("Chatbot DELETE failed", err);
    return jsonError("Failed to delete chatbot", 500);
  }
}
