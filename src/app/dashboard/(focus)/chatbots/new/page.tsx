import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import type { TemplatePickerItem } from "@/components/chatbot/template-card";
import { NewChatbotChoice } from "@/components/chatbot/new-chatbot-choice";

export default async function NewChatbotPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const { client: clientWorkspaceId } = await searchParams;
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const plan = resolvePlan(planContextFromProfile(profile));
  const supabase = await createClient();

  let templates: TemplatePickerItem[] = [];

  if (plan.templates) {
    const { data } = await supabase
      .from("bot_templates")
      .select(
        "id, name, description, niche, status, default_primary_color, starter_knowledge, default_welcome_message"
      )
      .eq("owner_user_id", profile.id)
      .order("updated_at", { ascending: false });

    templates = (data ?? []) as TemplatePickerItem[];
  }

  return (
    <div className="w-full">
      <NewChatbotChoice
        aiSetupAllowed={plan.leadCapture}
        templatesAllowed={plan.templates}
        templates={templates}
        clientWorkspaceId={clientWorkspaceId}
      />
    </div>
  );
}
