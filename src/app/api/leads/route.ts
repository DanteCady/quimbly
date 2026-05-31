import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";
import {
  jsonError,
  jsonOk,
  parseJsonBody,
  withWidgetCors,
} from "@/lib/api-utils";
import { leadRequestSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import {
  checkRateLimit,
  getClientIp,
  getWidgetRateLimit,
} from "@/lib/rate-limit";
import { mapPreChatSubmission, normalizePreChatFields } from "@/lib/pre-chat-form";
import { activeHoursFromChatbot, isWithinActiveHours } from "@/lib/active-hours";
import { planContextFromProfile } from "@/lib/plans";
import { resolveEffectivePlanContext } from "@/lib/effective-plan";
import { getSubscriptionEntitlement } from "@/lib/subscription-entitlement";
import { enforceLeadCaptureAccess } from "@/services/plan-enforcement";
import { notifyLeadCaptured } from "@/services/email";
import type { PreChatFormField } from "@/types/database";
import { TelemetryEvents } from "@/lib/telemetry/events";
import { trackEventFireAndForget } from "@/lib/telemetry/track";

export async function OPTIONS() {
  return withWidgetCors(new NextResponse(null, { status: 204 }));
}

export async function POST(request: Request) {
  try {
    const { data, error } = await parseJsonBody(request, leadRequestSchema);
    if (error) return withWidgetCors(error);

    const rateKey = `leads:${data!.chatbotId}:${getClientIp(request)}`;
    const rate = await checkRateLimit(rateKey, Math.max(10, getWidgetRateLimit() / 3));

    if (!rate.allowed) {
      return withWidgetCors(jsonError("Rate limit exceeded", 429));
    }

    const supabase = createServiceClient();

    const { data: chatbot, error: chatbotError } = await supabase
      .from("chatbots")
      .select(
        "id, user_id, name, status, lead_capture_enabled, pre_chat_gate_enabled, pre_chat_gate_fields, escalation_email, outside_hours_message, active_hours_enabled, active_hours_timezone, active_hours_start, active_hours_end, active_hours_days"
      )
      .eq("id", data!.chatbotId)
      .single();

    if (chatbotError || !chatbot) {
      return withWidgetCors(jsonError("Chatbot not found", 404));
    }

    if (chatbot.status !== "live") {
      return withWidgetCors(
        jsonError(
          "Chatbot is not published yet. Publish it from the dashboard to activate the widget.",
          403
        )
      );
    }

    if (!isWithinActiveHours(activeHoursFromChatbot(chatbot))) {
      return withWidgetCors(
        jsonError(
          chatbot.outside_hours_message ||
            "Live chat is unavailable outside active hours.",
          403
        )
      );
    }

    const isPreChat = data!.source === "pre_chat_gate";
    if (isPreChat && !chatbot.pre_chat_gate_enabled) {
      return withWidgetCors(
        jsonError("Pre-chat lead form is not enabled for this chatbot", 403)
      );
    }
    if (!isPreChat && !chatbot.lead_capture_enabled) {
      return withWidgetCors(
        jsonError("Lead capture is not enabled for this chatbot", 403)
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", chatbot.user_id)
      .single();

    const subscription = profile
      ? await getSubscriptionEntitlement(chatbot.user_id)
      : null;

    try {
      enforceLeadCaptureAccess(
        profile
          ? resolveEffectivePlanContext(
              planContextFromProfile(profile),
              subscription
            )
          : { plan: "free", email: null }
      );
    } catch (planErr) {
      const message =
        planErr instanceof Error ? planErr.message : "Plan limit reached";
      return withWidgetCors(jsonError(message, 403));
    }

    let name = data!.name;
    let email = data!.email;
    let phone = data!.phone;
    let message = data!.message;
    let metadata: Record<string, string> = {};

    if (isPreChat) {
      const fields = normalizePreChatFields(
        (chatbot.pre_chat_gate_fields ?? []) as PreChatFormField[]
      );
      const values = data!.fields ?? {};

      for (const field of fields) {
        if (field.required && !values[field.id]?.trim()) {
          return withWidgetCors(jsonError(`${field.label} is required`, 400));
        }
      }

      const mapped = mapPreChatSubmission(fields, values);
      if (!mapped.email) {
        return withWidgetCors(
          jsonError("An email field is required in the pre-chat form", 400)
        );
      }

      name = mapped.name;
      email = mapped.email;
      phone = mapped.phone;
      message = mapped.message;
      metadata = mapped.metadata;
    } else {
      if (!name || !email) {
        return withWidgetCors(jsonError("Name and email are required", 400));
      }
    }

    if (data!.metadata) {
      metadata = { ...data!.metadata, ...metadata };
    }

    if (data!.conversationId) {
      const { data: conversation, error: conversationError } = await supabase
        .from("conversations")
        .select("id, chatbot_id, visitor_id")
        .eq("id", data!.conversationId)
        .maybeSingle();

      if (
        conversationError ||
        !conversation ||
        conversation.chatbot_id !== chatbot.id
      ) {
        return withWidgetCors(jsonError("Invalid conversation", 400));
      }

      if (
        data!.visitorId &&
        conversation.visitor_id !== data!.visitorId
      ) {
        return withWidgetCors(jsonError("Invalid conversation", 400));
      }
    }

    const { data: lead, error: insertError } = await supabase
      .from("leads")
      .insert({
        chatbot_id: chatbot.id,
        user_id: chatbot.user_id,
        conversation_id: data!.conversationId ?? null,
        name,
        email,
        phone: phone ?? null,
        message: message ?? null,
        source: isPreChat ? "pre_chat_gate" : "widget",
        metadata,
      })
      .select("id")
      .single();

    if (insertError || !lead) {
      logger.error("Lead insert failed", insertError);
      return withWidgetCors(jsonError("Failed to save lead", 500));
    }

    await notifyLeadCaptured({
      name,
      email,
      chatbotName: chatbot.name,
      escalationEmail: chatbot.escalation_email,
    });

    trackEventFireAndForget({
      name: TelemetryEvents.lead_captured,
      userId: chatbot.user_id,
      chatbotId: chatbot.id,
      source: "widget",
      properties: {
        lead_source: isPreChat ? "pre_chat_gate" : "widget",
        conversation_id: data!.conversationId ?? null,
      },
    });

    return withWidgetCors(jsonOk({ id: lead.id }, 201));
  } catch (err) {
    logger.error("Lead capture failed", err);
    return withWidgetCors(jsonError("Failed to capture lead", 500));
  }
}
