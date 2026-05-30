import { createServiceClient } from "@/lib/supabase/admin";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-utils";
import { leadRequestSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { enforceLeadCaptureAccess } from "@/services/plan-enforcement";
import { notifyLeadCaptured } from "@/services/email";
import type { PlanId } from "@/types/database";

export async function POST(request: Request) {
  try {
    const { data, error } = await parseJsonBody(request, leadRequestSchema);
    if (error) return error;

    const supabase = createServiceClient();

    const { data: chatbot, error: chatbotError } = await supabase
      .from("chatbots")
      .select("id, user_id, name, lead_capture_enabled, escalation_email")
      .eq("id", data.chatbotId)
      .single();

    if (chatbotError || !chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    if (!chatbot.lead_capture_enabled) {
      return jsonError("Lead capture is not enabled for this chatbot", 403);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("plan")
      .eq("id", chatbot.user_id)
      .single();

    try {
      enforceLeadCaptureAccess((profile?.plan ?? "starter") as PlanId);
    } catch (planErr) {
      const message =
        planErr instanceof Error ? planErr.message : "Plan limit reached";
      return jsonError(message, 403);
    }

    const { data: lead, error: insertError } = await supabase
      .from("leads")
      .insert({
        chatbot_id: chatbot.id,
        user_id: chatbot.user_id,
        conversation_id: data.conversationId ?? null,
        name: data.name,
        email: data.email,
        phone: data.phone ?? null,
        message: data.message ?? null,
        source: "widget",
      })
      .select("id")
      .single();

    if (insertError || !lead) {
      logger.error("Lead insert failed", insertError);
      return jsonError("Failed to save lead", 500);
    }

    await notifyLeadCaptured({
      name: data.name,
      email: data.email,
      chatbotName: chatbot.name,
      escalationEmail: chatbot.escalation_email,
    });

    return jsonOk({ id: lead.id }, 201);
  } catch (err) {
    logger.error("Lead capture failed", err);
    return jsonError("Failed to capture lead", 500);
  }
}
