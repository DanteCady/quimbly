import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { BuilderSteps } from "@/components/chatbot/builder-steps";
import { StepBasics } from "@/components/chatbot/step-basics";
import { StepKnowledge } from "@/components/chatbot/step-knowledge";
import { StepAppearance } from "@/components/chatbot/step-appearance";
import { StepBehavior } from "@/components/chatbot/step-behavior";
import { StepPublish } from "@/components/chatbot/step-publish";
import { BuilderStepTracker } from "@/components/chatbot/builder-step-tracker";
import type { Chatbot, ChatbotKnowledgeItem } from "@/types/database";

export default async function ChatbotBuilderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string; from?: string }>;
}) {
  const { id } = await params;
  const { step: stepParam, from } = await searchParams;
  const step = Math.min(5, Math.max(1, parseInt(stepParam ?? "1", 10) || 1));
  const aiReview = from === "ai";

  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const { data: chatbot } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!chatbot) notFound();
  const bot = chatbot as Chatbot;
  const plan = resolvePlan(planContextFromProfile(profile));

  let knowledge: ChatbotKnowledgeItem[] = [];
  let clientWorkspaces: { id: string; company_name: string | null; client_name: string }[] =
    [];

  if (plan.clientWorkspaces) {
    const { data: workspaces } = await supabase
      .from("client_workspaces")
      .select("id, company_name, client_name")
      .eq("owner_user_id", profile.id)
      .eq("status", "active")
      .order("company_name", { ascending: true });
    clientWorkspaces = workspaces ?? [];
  }

  if (step === 2) {
    const { data } = await supabase
      .from("chatbot_knowledge_items")
      .select("*")
      .eq("chatbot_id", id)
      .order("sort_order", { ascending: true });
    knowledge = (data ?? []) as ChatbotKnowledgeItem[];
  }

  const stepTitles = ["Basics", "Knowledge", "Appearance", "Behavior", "Publish"];

  return (
    <div className="w-full">
      <BuilderStepTracker
        chatbotId={id}
        step={step}
        stepName={stepTitles[step - 1] ?? "Unknown"}
      />
      <div className="mb-6">
        <h2 className="text-lg font-semibold">{bot.name}</h2>
        <p className="text-sm text-muted-foreground">
          Step {step} of 5 — {stepTitles[step - 1]}
        </p>
      </div>

      <BuilderSteps chatbotId={id} currentStep={step} />

      {step === 1 && (
        <StepBasics
          chatbot={bot}
          chatbotId={id}
          websiteImportAllowed={plan.leadCapture}
          aiReview={aiReview}
          clientWorkspaces={clientWorkspaces}
        />
      )}
      {step === 2 && (
        <StepKnowledge
          chatbotId={id}
          items={knowledge}
          websiteUrl={bot.website_url}
          websiteImportAllowed={plan.leadCapture}
          liveWebsiteSyncAllowed={plan.liveWebsiteSync}
          liveWebsiteSyncEnabled={bot.live_website_sync_enabled ?? false}
          websiteKnowledgeSyncedAt={bot.website_knowledge_synced_at}
        />
      )}
      {step === 3 && (
        <StepAppearance
          chatbot={bot}
          chatbotId={id}
          widgetCustomizationAllowed={plan.widgetCustomization}
          leadCaptureAllowed={plan.leadCapture}
          postChatFeedbackAllowed={plan.conversationHistory}
          removeBrandingAllowed={plan.removeBranding}
          visitorTrackingAllowed={plan.visitorTracking}
        />
      )}
      {step === 4 && <StepBehavior chatbot={bot} chatbotId={id} />}
      {step === 5 && (
        <StepPublish
          chatbot={bot}
          chatbotId={id}
          agencyLicensePrice={plan.liveChatbotLicensing?.licensePriceMonthly}
        />
      )}
    </div>
  );
}
