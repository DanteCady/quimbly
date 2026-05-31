import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { InChatGrowthForm } from "@/components/chatbot/in-chat-growth-form";
import type { Chatbot } from "@/types/database";

export default async function InChatGrowthPage({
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
    <InChatGrowthForm
      chatbotId={id}
      prompt={bot.lead_capture_prompt ?? "Can I get your email to follow up?"}
      escalationEmail={bot.escalation_email ?? ""}
    />
  );
}
