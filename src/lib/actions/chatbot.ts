"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { canCreateChatbot } from "@/services/usage";
import type { ChatbotGoal, BotTone, WidgetPosition } from "@/types/database";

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

  const limit = await canCreateChatbot(profile.id, profile.plan);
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

export async function updateChatbotAppearance(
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
  const { error } = await supabase.from("chatbots").update({ ...data, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/chatbots/${id}/builder`);
  revalidatePath(`/dashboard/chatbots/${id}`);
}

export async function updateChatbotBehavior(
  id: string,
  data: {
    tone: BotTone;
    fallback_message: string;
    lead_capture_enabled: boolean;
    lead_capture_prompt?: string;
    escalation_email?: string;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("chatbots")
    .update({
      tone: data.tone,
      fallback_message: data.fallback_message,
      lead_capture_enabled: data.lead_capture_enabled,
      lead_capture_prompt: data.lead_capture_prompt || null,
      escalation_email: data.escalation_email || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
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
  const { error } = await supabase.from("chatbot_knowledge_items").insert({
    chatbot_id: chatbotId,
    user_id: profile.id,
    title,
    content,
    source_type: "manual",
  });
  if (error) throw new Error(error.message);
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
