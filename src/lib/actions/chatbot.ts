"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { canCreateChatbot } from "@/services/usage";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { normalizePreChatFields } from "@/lib/pre-chat-form";
import type {
  ChatbotGoal,
  BotTone,
  WidgetPosition,
  PreChatFormField,
} from "@/types/database";

const DEFAULTS = {
  name: "Untitled Chatbot",
  business_name: "My Business",
  goal: "support" as ChatbotGoal,
  welcome_message: "Hi! How can I help you today?",
  placeholder_text: "Type a message...",
  primary_color: "#6366f1",
  avatar_text: "Q",
  position: "bottom-right" as WidgetPosition,
  tone: "friendly" as BotTone,
  fallback_message: "I'm not sure about that. Let me connect you with someone who can help.",
  lead_capture_enabled: false,
  status: "draft" as const,
};

export async function createDraftChatbot() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const limit = await canCreateChatbot(
    profile.id,
    planContextFromProfile(profile)
  );
  if (!limit.allowed) {
    redirect("/dashboard/chatbots?limit=reached");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chatbots")
    .insert({ user_id: profile.id, ...DEFAULTS })
    .select("id")
    .single();

  if (error || !data) throw new Error("Failed to create chatbot");
  redirect(`/dashboard/chatbots/${data.id}/builder`);
}

export async function updateChatbotBasics(
  id: string,
  data: {
    name: string;
    business_name: string;
    website_url?: string;
    business_description?: string;
    goal: ChatbotGoal;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      name: data.name,
      business_name: data.business_name,
      website_url: data.website_url || null,
      business_description: data.business_description || null,
      goal: data.goal,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function updateChatbotWidgetStyling(
  id: string,
  data: {
    welcome_message: string;
    placeholder_text: string;
    primary_color: string;
    avatar_text: string;
    position: WidgetPosition;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      welcome_message: data.welcome_message,
      placeholder_text: data.placeholder_text,
      primary_color: data.primary_color,
      avatar_text: data.avatar_text,
      position: data.position,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function savePreChatGateSettings(
  id: string,
  data: {
    enabled: boolean;
    title: string;
    description: string;
    fields: PreChatFormField[];
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) throw new Error("Upgrade to Pro to use lead capture");

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      pre_chat_gate_enabled: data.enabled,
      pre_chat_gate_title: data.title || "Before we chat",
      pre_chat_gate_description: data.description || null,
      pre_chat_gate_fields: data.enabled
        ? normalizePreChatFields(data.fields)
        : [],
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGrowthPaths(id);
}

export async function saveInChatLeadCaptureSettings(
  id: string,
  data: {
    enabled: boolean;
    prompt: string;
    escalation_email: string;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) throw new Error("Upgrade to Pro to use lead capture");

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      lead_capture_enabled: data.enabled,
      lead_capture_prompt: data.prompt || null,
      escalation_email: data.escalation_email || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGrowthPaths(id);
}

function revalidateGrowthPaths(chatbotId: string) {
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/pre-chat`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/in-chat`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder/growth/branding`);
  revalidatePath(`/dashboard/chatbots/${chatbotId}`);
}

export async function updateChatbotAppearance(
  id: string,
  data: {
    welcome_message: string;
    placeholder_text: string;
    primary_color: string;
    avatar_text: string;
    position: WidgetPosition;
    lead_capture_enabled?: boolean;
    lead_capture_prompt?: string;
    pre_chat_gate_enabled?: boolean;
    pre_chat_gate_title?: string;
    pre_chat_gate_description?: string;
    pre_chat_gate_fields?: PreChatFormField[];
    escalation_email?: string;
  }
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  const leadFeaturesEnabled = plan.leadCapture;

  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      welcome_message: data.welcome_message,
      placeholder_text: data.placeholder_text,
      primary_color: data.primary_color,
      avatar_text: data.avatar_text,
      position: data.position,
      lead_capture_enabled:
        leadFeaturesEnabled && (data.lead_capture_enabled ?? false),
      lead_capture_prompt: data.lead_capture_prompt || null,
      pre_chat_gate_enabled:
        leadFeaturesEnabled && (data.pre_chat_gate_enabled ?? false),
      pre_chat_gate_title: data.pre_chat_gate_title ?? "Before we chat",
      pre_chat_gate_description: data.pre_chat_gate_description || null,
      pre_chat_gate_fields: leadFeaturesEnabled
        ? normalizePreChatFields(data.pre_chat_gate_fields ?? [])
        : [],
      escalation_email: data.escalation_email || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function updateChatbotBehavior(
  id: string,
  data: {
    tone: BotTone;
    fallback_message: string;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      tone: data.tone,
      fallback_message: data.fallback_message,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function publishChatbot(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({ status: "live", updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}`);
  revalidatePath("/dashboard/chatbots");
}

export async function addKnowledgeItem(
  chatbotId: string,
  title: string,
  content: string
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  const { data: lastItem } = await supabase
    .from("chatbot_knowledge_items")
    .select("sort_order")
    .eq("chatbot_id", chatbotId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const sort_order = (lastItem?.sort_order ?? -1) + 1;

  const { error } = await supabase.from("chatbot_knowledge_items").insert({
    chatbot_id: chatbotId,
    user_id: profile.id,
    title,
    content,
    source_type: "manual",
    sort_order,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function reorderKnowledgeItems(
  chatbotId: string,
  orderedIds: string[]
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const supabase = await createClient();
  const updates = orderedIds.map((id, sort_order) =>
    supabase
      .from("chatbot_knowledge_items")
      .update({
        sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("chatbot_id", chatbotId)
      .eq("user_id", profile.id)
  );

  const results = await Promise.all(updates);
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(failed.error.message);

  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function deleteKnowledgeItem(id: string, chatbotId: string) {
  const supabase = await createClient();
  await supabase.from("chatbot_knowledge_items").delete().eq("id", id);
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function completeOnboarding(data: {
  full_name: string;
  company_name?: string;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  await supabase
    .from("profiles")
    .update({
      full_name: data.full_name,
      company_name: data.company_name || null,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  redirect("/dashboard");
}
