"use server";

import { revalidatePath } from "next/cache";
import { getProfile } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import {
  normalizeTemplateLayout,
  type TemplateBlock,
} from "@/lib/template-builder";

export async function updateTemplateBuilderLayout(
  templateId: string,
  layout: TemplateBlock[]
) {
  const profile = await getProfile();
  if (!profile) throw new Error("Unauthorized");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.visualBuilder) {
    throw new Error("Visual template builder requires Creator or Agency.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bot_templates")
    .update({
      builder_layout: normalizeTemplateLayout(layout),
      updated_at: new Date().toISOString(),
    })
    .eq("id", templateId)
    .eq("owner_user_id", profile.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/templates/${templateId}`);
  revalidatePath(`/dashboard/templates/${templateId}/builder`);
}
