import { redirect } from "next/navigation";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { NewChatbotChoice } from "@/components/chatbot/new-chatbot-choice";

export default async function NewChatbotPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const plan = resolvePlan(planContextFromProfile(profile));

  return (
    <div className="mx-auto max-w-3xl">
      <NewChatbotChoice aiSetupAllowed={plan.leadCapture} />
    </div>
  );
}
