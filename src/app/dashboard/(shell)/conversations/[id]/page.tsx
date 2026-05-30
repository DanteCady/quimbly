import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";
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
import type { Message } from "@/types/database";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const plan = getPlan(profile.plan);
  if (!plan.conversationHistory) notFound();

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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/dashboard/conversations">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to conversations
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{chatbotName ?? "Conversation"}</CardTitle>
          <CardDescription>
            Started {formatDateTime(conversation.created_at)} · Source:{" "}
            {conversation.source}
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
                    : "bg-muted"
                )}
              >
                {msg.content}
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
