import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { BrandingGrowthForm } from "@/components/chatbot/branding-growth-form";

export default async function BrandingGrowthPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.removeBranding) redirect(`/dashboard/chatbots/${id}/builder?step=3`);

  const supabase = await createClient();
  const { data: chatbot } = await supabase
    .from("chatbots")
    .select("id")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!chatbot) notFound();

  return <BrandingGrowthForm chatbotId={id} />;
}
