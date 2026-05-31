import Link from "next/link";
import { Bot, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { ChatbotCard } from "@/components/chatbot/chatbot-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";
import type { Chatbot } from "@/types/database";

export default async function ChatbotsPage({
  searchParams,
}: {
  searchParams: Promise<{ limit?: string }>;
}) {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("chatbots")
    .select("*")
    .eq("user_id", profile.id)
    .order("updated_at", { ascending: false });

  const chatbots = (data ?? []) as Chatbot[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground">
            Manage your AI chatbots and their settings.
          </p>
          {params.limit === "reached" && (
            <p className="mt-1 text-sm text-destructive">
              Chatbot limit reached. Upgrade your plan to create more.
            </p>
          )}
        </div>
        <Button asChild>
          <Link href="/dashboard/chatbots/new">
            <Plus className="mr-2 h-4 w-4" />
            New chatbot
          </Link>
        </Button>
      </div>

      {chatbots.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No chatbots yet"
          description="Create your first AI chatbot to engage visitors on your website."
          actionLabel="Create chatbot"
          actionHref="/dashboard/chatbots/new"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {chatbots.map((bot) => (
            <ChatbotCard
              key={bot.id}
              chatbot={bot}
              templatesAllowed={plan.templates}
              agencyLicensePrice={
                plan.liveChatbotLicensing?.licensePriceMonthly
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
