"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import {
  buildLayoutFromFeatures,
  defaultTemplateLayout,
  normalizeTemplateLayout,
  type TemplateBlock,
} from "@/lib/template-builder";
import { normalizeStarterKnowledge } from "@/lib/template-knowledge";
import { canCreateChatbot } from "@/services/usage";
import type { BotTemplate, Chatbot, ChatbotGoal, TemplateVisibility } from "@/types/database";

const TEMPLATE_DEFAULTS = {
  name: "Untitled template",
  description: null,
  niche: null,
  visibility: "private" as TemplateVisibility,
  status: "draft" as const,
  default_welcome_message: "Hi! How can I help you today?",
  default_placeholder_text: "Type a message...",
  default_tone: "friendly" as const,
  default_goal: "support" as ChatbotGoal,
  default_fallback_message:
    "I'm not sure about that. Let me connect you with someone who can help.",
  default_primary_color: "#6366f1",
  feature_pre_chat_gate: false,
  feature_lead_capture: true,
  starter_knowledge: [],
  licensing_enabled: false,
  builder_layout: defaultTemplateLayout(),
};

export type TemplateEditorPayload = {
  name: string;
  description?: string | null;
  niche?: string | null;
  visibility: TemplateVisibility;
  status?: "draft" | "published";
  default_welcome_message: string;
  default_placeholder_text: string;
  default_tone: BotTemplate["default_tone"];
  default_goal: ChatbotGoal;
  default_fallback_message: string;
  default_primary_color: string;
  feature_pre_chat_gate: boolean;
  feature_lead_capture: boolean;
  starter_knowledge: ReturnType<typeof normalizeStarterKnowledge>;
  licensing_enabled: boolean;
  price_monthly?: number | null;
};

async function requireTemplateAccess() {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.templates) {
    throw new Error("Your plan does not include bot templates.");
  }

  return profile;
}

async function getOwnedTemplate(templateId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("id", templateId)
    .eq("owner_user_id", userId)
    .single();

  if (error || !data) return null;
  return data as BotTemplate;
}

async function getDeployableTemplate(templateId: string, userId: string) {
  const owned = await getOwnedTemplate(templateId, userId);
  if (owned) return owned;

  const supabase = await createClient();
  const { data: license } = await supabase
    .from("bot_template_licenses")
    .select("template_id")
    .eq("template_id", templateId)
    .eq("licensee_user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (!license) return null;

  const { data } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("id", templateId)
    .single();

  return (data as BotTemplate | null) ?? null;
}

async function getOwnedChatbot(chatbotId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", chatbotId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data as Chatbot;
}

export async function createTemplateFromChatbot(chatbotId: string) {
  const profile = await requireTemplateAccess();
  const chatbot = await getOwnedChatbot(chatbotId, profile.id);
  if (!chatbot) {
    throw new Error("Chatbot not found");
  }

  const supabase = await createClient();
  const { data: knowledgeRows } = await supabase
    .from("chatbot_knowledge_items")
    .select("title, content")
    .eq("chatbot_id", chatbotId)
    .eq("user_id", profile.id)
    .order("sort_order", { ascending: true });

  const starterKnowledge = normalizeStarterKnowledge(
    (knowledgeRows ?? []).map((row) => ({
      id: crypto.randomUUID(),
      title: row.title,
      content: row.content,
    }))
  );

  const featurePreChatGate = chatbot.pre_chat_gate_enabled;
  const featureLeadCapture = chatbot.lead_capture_enabled;
  const layout = buildLayoutFromFeatures({
    preChatGate: featurePreChatGate,
    leadCapture: featureLeadCapture,
  });

  const templateName = chatbot.name.endsWith(" template")
    ? chatbot.name
    : `${chatbot.name} template`;

  const { data, error } = await supabase
    .from("bot_templates")
    .insert({
      owner_user_id: profile.id,
      name: templateName,
      description:
        chatbot.business_description?.trim() ||
        `Blueprint based on ${chatbot.business_name}.`,
      niche: chatbot.business_name,
      visibility: "private" as TemplateVisibility,
      status: "draft",
      default_welcome_message: chatbot.welcome_message,
      default_placeholder_text: chatbot.placeholder_text,
      default_tone: chatbot.tone,
      default_goal: chatbot.goal as ChatbotGoal,
      default_fallback_message: chatbot.fallback_message,
      default_primary_color: chatbot.primary_color,
      feature_pre_chat_gate: featurePreChatGate,
      feature_lead_capture: featureLeadCapture,
      starter_knowledge: starterKnowledge,
      licensing_enabled: false,
      builder_layout: layout,
    })
    .select("id")
    .single();

  if (error || !data) throw new Error("Failed to create template");

  revalidatePath("/dashboard/templates");
  redirect(`/dashboard/templates/${data.id}/edit`);
}

export async function createDraftTemplate() {
  const profile = await requireTemplateAccess();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("bot_templates")
    .insert({
      owner_user_id: profile.id,
      ...TEMPLATE_DEFAULTS,
      builder_layout: buildLayoutFromFeatures({
        preChatGate: TEMPLATE_DEFAULTS.feature_pre_chat_gate,
        leadCapture: TEMPLATE_DEFAULTS.feature_lead_capture,
      }),
    })
    .select("id")
    .single();

  if (error || !data) throw new Error("Failed to create template");
  redirect(`/dashboard/templates/${data.id}/edit`);
}

export async function updateTemplate(
  templateId: string,
  payload: TemplateEditorPayload
) {
  const profile = await requireTemplateAccess();
  const supabase = await createClient();

  const layout = buildLayoutFromFeatures({
    preChatGate: payload.feature_pre_chat_gate,
    leadCapture: payload.feature_lead_capture,
  });

  const { error } = await supabase
    .from("bot_templates")
    .update({
      name: payload.name,
      description: payload.description?.trim() || null,
      niche: payload.niche?.trim() || null,
      visibility: payload.visibility,
      status: payload.status ?? "draft",
      default_welcome_message: payload.default_welcome_message,
      default_placeholder_text: payload.default_placeholder_text,
      default_tone: payload.default_tone,
      default_goal: payload.default_goal,
      default_fallback_message: payload.default_fallback_message,
      default_primary_color: payload.default_primary_color,
      feature_pre_chat_gate: payload.feature_pre_chat_gate,
      feature_lead_capture: payload.feature_lead_capture,
      starter_knowledge: normalizeStarterKnowledge(payload.starter_knowledge),
      licensing_enabled: payload.licensing_enabled,
      price_monthly: payload.price_monthly ?? null,
      builder_layout: layout,
      updated_at: new Date().toISOString(),
    })
    .eq("id", templateId)
    .eq("owner_user_id", profile.id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/templates");
  revalidatePath(`/dashboard/templates/${templateId}`);
  revalidatePath(`/dashboard/templates/${templateId}/edit`);
}

export async function updateTemplateBuilderLayout(
  templateId: string,
  layout: TemplateBlock[]
) {
  const profile = await requireTemplateAccess();
  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.visualBuilder) {
    throw new Error("Visual template builder requires Creator or Agency.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bot_templates")
    .update({
      builder_layout: normalizeTemplateLayout(layout),
      updated_at: new Date().toISOString(),
    })
    .eq("id", templateId)
    .eq("owner_user_id", profile.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/templates/${templateId}`);
  revalidatePath(`/dashboard/templates/${templateId}/edit`);
}

export async function createChatbotFromTemplate(templateId: string) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const limit = await canCreateChatbot(
    profile.id,
    planContextFromProfile(profile)
  );
  if (!limit.allowed) {
    redirect("/dashboard/chatbots?limit=reached");
  }

  const template = await getDeployableTemplate(templateId, profile.id);
  if (!template) {
    throw new Error("Template not found");
  }

  const supabase = await createClient();
  const knowledge = normalizeStarterKnowledge(template.starter_knowledge);
  const layout = normalizeTemplateLayout(template.builder_layout);
  const preChatEnabled = layout.some(
    (block) => block.type === "pre_chat_gate" && block.enabled
  );
  const leadCaptureEnabled = layout.some(
    (block) => block.type === "lead_capture" && block.enabled
  );

  const chatbotName = `${template.name} bot`;
  const businessName = template.niche?.trim() || template.name;

  const { data: chatbot, error } = await supabase
    .from("chatbots")
    .insert({
      user_id: profile.id,
      source_template_id: template.id,
      is_template_based: true,
      name: chatbotName,
      business_name: businessName,
      goal: template.default_goal ?? "support",
      welcome_message: template.default_welcome_message,
      placeholder_text: template.default_placeholder_text,
      primary_color: template.default_primary_color,
      tone: template.default_tone,
      fallback_message: template.default_fallback_message,
      pre_chat_gate_enabled: preChatEnabled || template.feature_pre_chat_gate,
      lead_capture_enabled: leadCaptureEnabled || template.feature_lead_capture,
      lead_capture_prompt: leadCaptureEnabled
        ? "Leave your contact info and we'll follow up."
        : null,
      status: "draft",
    })
    .select("id")
    .single();

  if (error || !chatbot) throw new Error("Failed to create chatbot");

  if (knowledge.length > 0) {
    const rows = knowledge.map((item, index) => ({
      chatbot_id: chatbot.id,
      user_id: profile.id,
      title: item.title,
      content: item.content,
      source_type: "manual" as const,
      sort_order: index,
    }));

    const { error: knowledgeError } = await supabase
      .from("chatbot_knowledge_items")
      .insert(rows);

    if (knowledgeError) throw new Error(knowledgeError.message);
  }

  revalidatePath("/dashboard/chatbots");
  redirect(`/dashboard/chatbots/${chatbot.id}/builder?from=template`);
}
