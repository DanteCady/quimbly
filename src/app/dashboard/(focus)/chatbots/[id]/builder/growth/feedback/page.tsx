import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { normalizePostChatFeedback } from "@/lib/post-chat-feedback";
import { FeedbackGrowthForm } from "@/components/chatbot/feedback-growth-form";
import type { Chatbot } from "@/types/database";

export default async function FeedbackGrowthPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.conversationHistory) {
    redirect(`/dashboard/chatbots/${id}/builder?step=3`);
  }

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
    <FeedbackGrowthForm
      chatbotId={id}
      config={normalizePostChatFeedback(bot)}
    />
  );
}
