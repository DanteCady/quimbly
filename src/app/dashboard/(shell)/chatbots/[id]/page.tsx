import Link from "next/link";
import { notFound } from "next/navigation";
import { Code, MessageSquare, Pencil, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChatPreview } from "@/components/chatbot/chat-preview";
import { CopyableId } from "@/components/dashboard/copyable-id";
import { formatActiveHoursSummary, activeHoursFromChatbot } from "@/lib/active-hours";
import type { Chatbot } from "@/types/database";

export default async function ChatbotDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const { data: chatbot } = await supabase
    .from("chatbots")
    .select("*")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!chatbot) notFound();
  const bot = chatbot as Chatbot;

  const [conversations, leads, knowledge] = await Promise.all([
    supabase
      .from("conversations")
      .select("id, updated_at")
      .eq("chatbot_id", id)
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("chatbot_id", id),
    supabase
      .from("chatbot_knowledge_items")
      .select("id", { count: "exact", head: true })
      .eq("chatbot_id", id),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-xl text-lg font-bold text-white"
            style={{ backgroundColor: bot.primary_color }}
          >
            {bot.avatar_text}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">{bot.name}</h2>
              <Badge variant={bot.status === "live" ? "success" : "secondary"}>
                {bot.status}
              </Badge>
            </div>
            <p className="text-muted-foreground">{bot.business_name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/chatbots/${id}/builder`}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/dashboard/chatbots/${id}/embed`}>
              <Code className="mr-2 h-4 w-4" />
              Embed
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Conversations</CardDescription>
            <CardTitle className="text-2xl">
              {conversations.data?.length ?? 0}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Leads</CardDescription>
            <CardTitle className="text-2xl">{leads.count ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Knowledge items</CardDescription>
            <CardTitle className="text-2xl">{knowledge.count ?? 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <CopyableId value={id} />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Goal</span>
              <span className="capitalize">{bot.goal.replace("_", " ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tone</span>
              <span className="capitalize">{bot.tone.replace("_", " ")}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Active hours</span>
              <span className="text-right">
                {formatActiveHoursSummary(activeHoursFromChatbot(bot))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created</span>
              <span>{formatDate(bot.created_at)}</span>
            </div>
            {bot.website_url && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Website</span>
                <a
                  href={bot.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {bot.website_url}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        <div>
          <p className="mb-3 text-sm font-medium">Live preview</p>
          <ChatPreview chatbot={bot} />
        </div>
      </div>

      {(conversations.data ?? []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Recent conversations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {conversations.data!.map((c) => (
              <Link
                key={c.id}
                href={`/dashboard/conversations/${c.id}`}
                className="flex items-center justify-between rounded-lg border p-3 text-sm hover:bg-muted/50"
              >
                <span>{formatDateTime(c.updated_at)}</span>
                <Users className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
