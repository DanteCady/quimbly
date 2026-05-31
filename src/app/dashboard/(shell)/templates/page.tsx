import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { TemplateCard, type TemplatePickerItem } from "@/components/chatbot/template-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";

export default async function TemplatesPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.templates) {
    redirect("/dashboard/billing?upgrade=templates");
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("bot_templates")
    .select(
      "id, name, description, niche, status, default_primary_color, starter_knowledge, default_welcome_message"
    )
    .eq("owner_user_id", profile.id)
    .order("updated_at", { ascending: false });

  const templates = (data ?? []) as TemplatePickerItem[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Templates</h2>
          <p className="text-sm text-muted-foreground">
            Reusable blueprints for niches and clients — deploy new chatbots
            without rebuilding from scratch.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/templates/new">
            <Plus className="mr-2 h-4 w-4" />
            New template
          </Link>
        </Button>
      </div>

      {templates.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No templates yet"
          description="Build a blueprint with defaults and starter knowledge, then create chatbots from it in one click."
          actionLabel="Create template"
          actionHref="/dashboard/templates/new"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}
