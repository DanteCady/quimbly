import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatDateTime } from "@/lib/utils";
import { relationName } from "@/lib/supabase/helpers";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatChatMessage } from "@/lib/format-chat-message";
import type { Message } from "@/types/database";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  const supabase = await createClient();
  const { data: conversation } = await supabase
    .from("conversations")
    .select("*, chatbots(name, primary_color, avatar_text)")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!conversation) notFound();

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  const chatbotName = relationName(conversation.chatbots);
  const backHref = plan.conversationHistory
    ? "/dashboard/conversations"
    : "/dashboard";
  const backLabel = plan.conversationHistory
    ? "Back to conversations"
    : "Back to dashboard";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href={backHref}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {backLabel}
        </Link>
      </Button>

      {!plan.conversationHistory && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              You&apos;re viewing a recent conversation. Upgrade to Pro for
              full history, search, and export.
            </p>
            <Button size="sm" asChild>
              <Link href="/dashboard/billing">Upgrade</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{chatbotName ?? "Conversation"}</CardTitle>
          <CardDescription>
            Started {formatDateTime(conversation.created_at)} · Source:{" "}
            {conversation.source}
            {conversation.rating != null && (
              <>
                {" "}
                · Rating:{" "}
                <span className="text-amber-500">
                  {"★".repeat(conversation.rating)}
                  {"☆".repeat(5 - conversation.rating)}
                </span>{" "}
                ({conversation.rating}/5)
              </>
            )}
            {conversation.status === "closed" && (
              <>
                {" "}
                ·{" "}
                {conversation.resolved === true
                  ? "Resolved"
                  : conversation.resolved === false
                    ? "Unresolved"
                    : "Closed"}
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {((messages ?? []) as Message[]).map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                  msg.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-muted chat-message-formatted"
                )}
              >
                {msg.role === "user" ? (
                  msg.content
                ) : (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: formatChatMessage(msg.content),
                    }}
                  />
                )}
                <p className="mt-1 text-xs opacity-60">
                  {formatDateTime(msg.created_at)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
