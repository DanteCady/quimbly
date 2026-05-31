import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { PreChatGrowthForm } from "@/components/chatbot/pre-chat-growth-form";
import {
  DEFAULT_PRE_CHAT_FIELDS,
  normalizePreChatFields,
} from "@/lib/pre-chat-form";
import type { Chatbot } from "@/types/database";

export default async function PreChatGrowthPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.leadCapture) redirect(`/dashboard/chatbots/${id}/builder?step=3`);

  const supabase = await createClient();
  const { data: chatbot } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!chatbot) notFound();
  const bot = chatbot as Chatbot;

  return (
    <PreChatGrowthForm
      chatbotId={id}
      title={bot.pre_chat_gate_title ?? "Before we chat"}
      description={bot.pre_chat_gate_description ?? ""}
      fields={normalizePreChatFields(
        bot.pre_chat_gate_fields?.length
          ? bot.pre_chat_gate_fields
          : DEFAULT_PRE_CHAT_FIELDS
      )}
    />
  );
}
