import { createServiceClient } from "@/lib/supabase/admin";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import {
  resolveEffectivePlanContext,
  subscriptionAllowsWidgetChat,
} from "@/lib/effective-plan";
import { getSubscriptionEntitlement } from "@/lib/subscription-entitlement";
import { normalizePreChatFields } from "@/lib/pre-chat-form";
import {
  DEFAULT_POST_CHAT_FEEDBACK,
  normalizePostChatFeedback,
} from "@/lib/post-chat-feedback";
import { generateChatResponse } from "@/services/openai";
import {
  checkMessageLimit,
  trackMessageUsage,
} from "@/services/usage";
import { generateVisitorId } from "@/lib/utils";
import { resolveConversationId } from "@/services/conversations";
import {
  activeHoursFromChatbot,
  isWithinActiveHours,
} from "@/lib/active-hours";
import {
  normalizeVisitorTrackingConfig,
  publicVisitorTrackingConfig,
} from "@/lib/visitor-tracking";
import {
  applyDefaultWidgetTheme,
  publicWidgetThemeFromChatbot,
} from "@/lib/widget-theme";
import { resolveWebsiteCorpusForChat } from "@/services/website-corpus";
import type { Chatbot, ChatbotFaqItem, ChatbotKnowledgeItem } from "@/types/database";
import type { PlanId } from "@/types/database";
import { TelemetryEvents } from "@/lib/telemetry/events";
import { trackEventFireAndForget } from "@/lib/telemetry/track";

interface ChatInput {
  chatbotId: string;
  message: string;
  visitorId?: string;
  conversationId?: string;
  mode: "preview" | "widget" | "demo";
  userId?: string;
  origin?: string | null;
  metadata?: Record<string, unknown>;
}

interface ChatResult {
  reply: string;
  conversationId: string;
  isFallback: boolean;
  leadCaptureEnabled: boolean;
}

async function loadChatbot(chatbotId: string): Promise<Chatbot | null> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", chatbotId)
    .single();
  return data;
}

async function loadKnowledge(chatbotId: string) {
  const supabase = createServiceClient();
  const [faqs, knowledge, template] = await Promise.all([
    supabase.from("chatbot_faq_items").select("*").eq("chatbot_id", chatbotId),
    supabase
      .from("chatbot_knowledge_items")
      .select("*")
      .eq("chatbot_id", chatbotId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("chatbots")
      .select("source_template_id")
      .eq("id", chatbotId)
      .single(),
  ]);

  let basePrompt: string | null = null;
  if (template.data?.source_template_id) {
    const { data: tmpl } = await supabase
      .from("bot_templates")
      .select("base_prompt")
      .eq("id", template.data.source_template_id)
      .single();
    basePrompt = tmpl?.base_prompt ?? null;
  }

  return {
    faqs: (faqs.data ?? []) as ChatbotFaqItem[],
    knowledge: (knowledge.data ?? []) as ChatbotKnowledgeItem[],
    basePrompt,
  };
}

function validateOrigin(chatbot: Chatbot, origin: string | null): boolean {
  if (!chatbot.allowed_domains?.length) return true;
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    return chatbot.allowed_domains.some(
      (d) => host === d || host.endsWith(`.${d}`)
    );
  } catch {
    return false;
  }
}

export async function processChat(input: ChatInput): Promise<ChatResult> {
  const chatbot = await loadChatbot(input.chatbotId);
  if (!chatbot) throw new Error("Chatbot not found");

  if (input.mode === "widget" || input.mode === "demo") {
    if (chatbot.status !== "live") {
      throw new Error("Chatbot is not live");
    }
    if (!validateOrigin(chatbot, input.origin ?? null)) {
      throw new Error("Origin not allowed");
    }
  }

  if (input.mode === "preview") {
    if (!input.userId || input.userId !== chatbot.user_id) {
      throw new Error("Unauthorized");
    }
  }

  const supabase = createServiceClient();
  const visitorId = input.visitorId ?? generateVisitorId();
  const source =
    input.mode === "preview"
      ? "preview"
      : input.mode === "demo"
        ? "demo"
        : "widget";

  if (
    input.mode === "widget" &&
    !isWithinActiveHours(activeHoursFromChatbot(chatbot))
  ) {
    const trackingMetadata = sanitizeTrackingMetadata(input.metadata);
    const conversationId = await resolveConversationId(
      chatbot.id,
      visitorId,
      chatbot.user_id,
      source,
      input.conversationId,
      trackingMetadata
    );

    await supabase.from("messages").insert({
      conversation_id: conversationId,
      chatbot_id: chatbot.id,
      role: "user",
      content: input.message,
    });

    await supabase.from("messages").insert({
      conversation_id: conversationId,
      chatbot_id: chatbot.id,
      role: "assistant",
      content: chatbot.outside_hours_message,
      is_fallback: false,
    });

    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);

    return {
      reply: chatbot.outside_hours_message,
      conversationId,
      isFallback: false,
      leadCaptureEnabled: false,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, email")
    .eq("id", chatbot.user_id)
    .single();

  const subscription = profile
    ? await getSubscriptionEntitlement(chatbot.user_id)
    : null;

  const planContext = profile
    ? resolveEffectivePlanContext(
        planContextFromProfile({
          plan: profile.plan,
          email: profile.email,
        }),
        subscription
      )
    : { plan: "free" as PlanId, email: null };

  if (
    (input.mode === "widget" || input.mode === "demo") &&
    profile &&
    !subscriptionAllowsWidgetChat(
      { plan: profile.plan, email: profile.email },
      subscription
    )
  ) {
    throw new Error("Subscription inactive — upgrade to restore your chatbot");
  }

  const limit = await checkMessageLimit(chatbot.user_id, planContext);
  if (!limit.allowed) {
    throw new Error("Monthly message limit reached");
  }

  const plan = resolvePlan(planContext);
  const { faqs, knowledge, basePrompt } = await loadKnowledge(input.chatbotId);
  const websiteCorpus = await resolveWebsiteCorpusForChat(chatbot, {
    websiteKnowledgeAllowed: plan.websiteKnowledge,
    liveWebsiteSyncAllowed: plan.liveWebsiteSync,
  });
  const trackingMetadata =
    input.mode === "widget" ? sanitizeTrackingMetadata(input.metadata) : undefined;
  const conversationId = await resolveConversationId(
    chatbot.id,
    visitorId,
    chatbot.user_id,
    source,
    input.conversationId,
    trackingMetadata
  );

  const { data: priorMessages } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .limit(10);

  const history = (priorMessages ?? []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  if (input.mode === "widget" && history.length === 0) {
    trackEventFireAndForget({
      name: TelemetryEvents.widget_conversation_started,
      userId: chatbot.user_id,
      chatbotId: chatbot.id,
      source: "widget",
      properties: { visitor_id: visitorId },
    });
  }

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    chatbot_id: chatbot.id,
    role: "user",
    content: input.message,
  });

  const response = await generateChatResponse(
    {
      businessName: chatbot.business_name,
      businessDescription: chatbot.business_description,
      tone: chatbot.tone,
      fallbackMessage: chatbot.fallback_message,
      faqs: faqs.map((f) => ({ question: f.question, answer: f.answer })),
      knowledge: knowledge.map((k) => ({ title: k.title, content: k.content })),
      websiteCorpus,
      basePrompt,
      leadCaptureEnabled: chatbot.lead_capture_enabled,
    },
    input.message,
    history
  );

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    chatbot_id: chatbot.id,
    role: "assistant",
    content: response.content,
    token_count: response.tokenCount,
    is_fallback: response.isFallback,
  });

  if (response.isFallback) {
    await supabase.from("unanswered_questions").insert({
      chatbot_id: chatbot.id,
      user_id: chatbot.user_id,
      conversation_id: conversationId,
      question: input.message,
    });
  }

  await trackMessageUsage(chatbot.user_id, chatbot.id);
  await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  return {
    reply: response.content,
    conversationId,
    isFallback: response.isFallback,
    leadCaptureEnabled: chatbot.lead_capture_enabled,
  };
}

export async function getPublicChatbotConfig(chatbotId: string) {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("chatbots")
    .select(
      "id, user_id, status, welcome_message, placeholder_text, primary_color, avatar_text, logo_url, position, widget_user_bubble_color, widget_panel_background, widget_messages_background, lead_capture_enabled, lead_capture_prompt, pre_chat_gate_enabled, pre_chat_gate_title, pre_chat_gate_description, pre_chat_gate_fields, business_name, allowed_domains, active_hours_enabled, active_hours_timezone, active_hours_start, active_hours_end, active_hours_days, outside_hours_message, visitor_tracking_enabled, visitor_tracking_config, post_chat_feedback_enabled, post_chat_resolution_enabled, post_chat_rating_enabled, post_chat_resolution_prompt, post_chat_rating_prompt, post_chat_thank_you_message"
    )
    .eq("id", chatbotId)
    .single();

  if (!data) return { kind: "not_found" as const };

  if (data.status !== "live") {
    return { kind: "draft" as const };
  }

  return {
    kind: "ok" as const,
    config: await sanitizePublicConfig(data),
  };
}

async function sanitizePublicConfig(
  chatbot: Record<string, unknown> & { user_id: string }
) {
  const supabase = createServiceClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, email")
    .eq("id", chatbot.user_id)
    .single();

  const plan = resolvePlan(
    profile
      ? planContextFromProfile({
          plan: profile.plan,
          email: profile.email,
        })
      : { plan: "free", email: null }
  );
  const { user_id: ownerId, ...config } = chatbot;
  void ownerId;

  if (!plan.leadCapture) {
    config.lead_capture_enabled = false;
    config.pre_chat_gate_enabled = false;
    config.pre_chat_gate_fields = [];
  } else if (config.pre_chat_gate_enabled) {
    config.pre_chat_gate_fields = normalizePreChatFields(
      config.pre_chat_gate_fields as Parameters<
        typeof normalizePreChatFields
      >[0]
    );
  }

  const activeHours = activeHoursFromChatbot({
    active_hours_enabled: Boolean(config.active_hours_enabled),
    active_hours_timezone: String(config.active_hours_timezone ?? "America/New_York"),
    active_hours_start: String(config.active_hours_start ?? "09:00"),
    active_hours_end: String(config.active_hours_end ?? "17:00"),
    active_hours_days: Array.isArray(config.active_hours_days)
      ? (config.active_hours_days as number[])
      : [1, 2, 3, 4, 5],
  });

  config.within_active_hours = isWithinActiveHours(activeHours);

  if (!plan.visitorTracking || !config.visitor_tracking_enabled) {
    config.visitor_tracking = null;
  } else {
    config.visitor_tracking = publicVisitorTrackingConfig(
      true,
      normalizeVisitorTrackingConfig(config.visitor_tracking_config)
    );
  }

  delete config.visitor_tracking_enabled;
  delete config.visitor_tracking_config;

  if (!plan.conversationHistory) {
    config.post_chat_feedback_enabled = false;
    config.post_chat_resolution_enabled = false;
    config.post_chat_rating_enabled = false;
  } else {
    const feedback = normalizePostChatFeedback({
      post_chat_feedback_enabled: Boolean(config.post_chat_feedback_enabled),
      post_chat_resolution_enabled: Boolean(config.post_chat_resolution_enabled),
      post_chat_rating_enabled: Boolean(config.post_chat_rating_enabled),
      post_chat_resolution_prompt: String(
        config.post_chat_resolution_prompt ?? DEFAULT_POST_CHAT_FEEDBACK.resolution_prompt
      ),
      post_chat_rating_prompt: String(
        config.post_chat_rating_prompt ?? DEFAULT_POST_CHAT_FEEDBACK.rating_prompt
      ),
      post_chat_thank_you_message: String(
        config.post_chat_thank_you_message ?? DEFAULT_POST_CHAT_FEEDBACK.thank_you_message
      ),
    });
    config.post_chat_feedback_enabled = feedback.enabled;
    config.post_chat_resolution_enabled = feedback.resolution_enabled;
    config.post_chat_rating_enabled = feedback.rating_enabled;
    config.post_chat_resolution_prompt = feedback.resolution_prompt;
    config.post_chat_rating_prompt = feedback.rating_prompt;
    config.post_chat_thank_you_message = feedback.thank_you_message;
  }

  if (!plan.widgetCustomization) {
    const defaults = applyDefaultWidgetTheme(config);
    Object.assign(config, defaults);
  }

  config.show_quimbly_branding = !plan.removeBranding;

  const theme = publicWidgetThemeFromChatbot(config);
  config.primary_color = theme.primary_color;
  config.avatar_text = theme.avatar_text;
  config.logo_url = theme.logo_url;
  config.position = theme.position;
  config.user_bubble_color = theme.user_bubble_color;
  config.panel_background = theme.panel_background;
  config.messages_background = theme.messages_background;
  delete config.widget_user_bubble_color;
  delete config.widget_panel_background;
  delete config.widget_messages_background;

  return config;
}

function sanitizeTrackingMetadata(
  metadata: Record<string, unknown> | undefined
): Record<string, string> | undefined {
  if (!metadata) return undefined;

  const sanitized: Record<string, string> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (typeof value === "string" && value.trim()) {
      sanitized[key.slice(0, 100)] = value.trim().slice(0, 500);
    }
  }

  return Object.keys(sanitized).length ? sanitized : undefined;
}
