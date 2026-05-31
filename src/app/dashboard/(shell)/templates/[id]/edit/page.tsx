import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { TemplateEditor } from "@/components/chatbot/template-editor/template-editor";
import type { BotTemplate } from "@/types/database";

export default async function TemplateEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.templates) redirect("/dashboard/billing?upgrade=templates");

  const supabase = await createClient();
  const { data: template } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("id", id)
    .eq("owner_user_id", profile.id)
    .single();

  if (!template) notFound();

  return (
    <TemplateEditor
      template={template as BotTemplate}
      licensingAllowed={plan.licensing}
    />
  );
}
