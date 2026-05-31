import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { TemplateVisualBuilder } from "@/components/chatbot/template-visual-builder";
import { normalizeTemplateLayout } from "@/lib/template-builder";
import type { BotTemplate } from "@/types/database";

export default async function TemplateBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.templates) redirect("/dashboard/billing?upgrade=templates");
  if (!plan.visualBuilder) redirect("/dashboard/billing?upgrade=visual-builder");

  const supabase = await createClient();
  const { data: template } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("id", id)
    .eq("owner_user_id", profile.id)
    .single();

  if (!template) notFound();

  const tmpl = {
    ...(template as BotTemplate),
    builder_layout: normalizeTemplateLayout(template.builder_layout),
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">{tmpl.name}</h2>
        <p className="text-sm text-muted-foreground">
          Visual template builder — Creator & Agency
        </p>
      </div>
      <TemplateVisualBuilder template={tmpl} />
    </div>
  );
}
