import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatDateTime } from "@/lib/utils";
import { relationName } from "@/lib/supabase/helpers";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConversationFilter } from "@/components/dashboard/conversation-filter";
import { ExportButton } from "@/components/dashboard/export-button";

export default async function ConversationsPage({
  searchParams,
}: {
  searchParams: Promise<{ chatbot?: string }>;
}) {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.conversationHistory) {
    return (
      <div className="rounded-xl border bg-muted/30 p-8 text-center">
        <h3 className="text-lg font-semibold">Conversation history</h3>
        <p className="mt-2 text-muted-foreground">
          Upgrade to Pro or higher to view conversation history.
        </p>
        <Link
          href="/dashboard/billing"
          className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
        >
          View plans
        </Link>
      </div>
    );
  }

  const { chatbot: chatbotFilter } = await searchParams;
  const supabase = await createClient();

  const { data: chatbots } = await supabase
    .from("chatbots")
    .select("id, name")
    .eq("user_id", profile.id);

  let query = supabase
    .from("conversations")
    .select("id, created_at, updated_at, source, chatbot_id, chatbots(name)")
    .eq("user_id", profile.id)
    .order("updated_at", { ascending: false })
    .limit(50);

  if (chatbotFilter) {
    query = query.eq("chatbot_id", chatbotFilter);
  }

  const { data: conversations } = await query;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          Review conversations from your chatbot widgets.
        </p>
        <div className="flex gap-2">
          <ConversationFilter
            chatbots={chatbots ?? []}
            current={chatbotFilter}
          />
          <ExportButton href="/api/export/conversations" />
        </div>
      </div>

      {(conversations ?? []).length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Conversations will appear here once visitors start chatting with your bots."
          actionLabel="View chatbots"
          actionHref="/dashboard/chatbots"
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All conversations</CardTitle>
            <CardDescription>
              {(conversations ?? []).length} recent conversations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {(conversations ?? []).map((conv) => (
                <Link
                  key={conv.id}
                  href={`/dashboard/conversations/${conv.id}`}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div>
                    <p className="font-medium">
                      {relationName(conv.chatbots) ?? "Chatbot"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(conv.updated_at)}
                    </p>
                  </div>
                  <Badge variant="secondary">{conv.source}</Badge>
                </Link>
              ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
