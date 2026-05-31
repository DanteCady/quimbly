import { createServiceClient } from "@/lib/supabase/admin";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { normalizePreChatFields } from "@/lib/pre-chat-form";
import { generateChatResponse } from "@/services/openai";
import {
  checkMessageLimit,
  trackMessageUsage,
} from "@/services/usage";
import { generateVisitorId } from "@/lib/utils";
import { resolveConversationId } from "@/services/conversations";
import type { Chatbot, ChatbotFaqItem, ChatbotKnowledgeItem } from "@/types/database";
import type { PlanId } from "@/types/database";

interface ChatInput {
  chatbotId: string;
  message: string;
  visitorId?: string;
  conversationId?: string;
  mode: "preview" | "widget" | "demo";
  userId?: string;
  origin?: string | null;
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
    if (chatbot.status !== "live" && input.mode === "widget") {
      if (process.env.NODE_ENV !== "development") {
        throw new Error("Chatbot is not live");
      }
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
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, email")
    .eq("id", chatbot.user_id)
    .single();

  const planContext = profile
    ? planContextFromProfile({
        plan: profile.plan,
        email: profile.email,
      })
    : { plan: "free" as PlanId, email: null };

  const limit = await checkMessageLimit(chatbot.user_id, planContext);
  if (!limit.allowed) {
    throw new Error("Monthly message limit reached");
  }

  const { faqs, knowledge, basePrompt } = await loadKnowledge(input.chatbotId);
  const visitorId = input.visitorId ?? generateVisitorId();
  const source = input.mode === "preview" ? "preview" : input.mode === "demo" ? "demo" : "widget";

  const conversationId = await resolveConversationId(
    chatbot.id,
    visitorId,
    chatbot.user_id,
    source,
    input.conversationId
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
      "id, user_id, status, welcome_message, placeholder_text, primary_color, avatar_text, position, lead_capture_enabled, lead_capture_prompt, pre_chat_gate_enabled, pre_chat_gate_title, pre_chat_gate_description, pre_chat_gate_fields, business_name, allowed_domains"
    )
    .eq("id", chatbotId)
    .single();

  if (!data) return { kind: "not_found" as const };

  if (data.status !== "live") {
    if (process.env.NODE_ENV === "development") {
      return {
        kind: "ok" as const,
        config: await sanitizePublicConfig(data),
      };
    }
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
  const { user_id: _ownerId, ...config } = chatbot;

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

  return config;
}
