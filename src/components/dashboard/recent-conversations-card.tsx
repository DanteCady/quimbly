import Link from "next/link";
import { ArrowRight, Bot, MessageSquare, Rocket } from "lucide-react";
import { relationName } from "@/lib/supabase/helpers";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ConversationRow {
  id: string;
  created_at: string;
  updated_at: string;
  chatbot_id: string;
  chatbots: { name: string } | { name: string }[] | null;
}

interface RecentConversationsCardProps {
  conversations: ConversationRow[];
  chatbotCount: number;
  liveBotCount: number;
  firstChatbotId?: string;
}

export function RecentConversationsCard({
  conversations,
  chatbotCount,
  liveBotCount,
  firstChatbotId,
}: RecentConversationsCardProps) {
  const hasConversations = conversations.length > 0;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Recent conversations</CardTitle>
        <CardDescription>Latest activity across your chatbots</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col">
        {hasConversations ? (
          <div className="flex flex-1 flex-col space-y-3">
            {conversations.map((conv) => (
              <Link
                key={conv.id}
                href={`/dashboard/conversations/${conv.id}`}
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {relationName(conv.chatbots) ?? "Chatbot"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(conv.updated_at)}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  View
                </Badge>
              </Link>
            ))}
          </div>
        ) : (
          <RecentConversationsEmpty
            chatbotCount={chatbotCount}
            liveBotCount={liveBotCount}
            firstChatbotId={firstChatbotId}
          />
        )}
      </CardContent>

      {hasConversations && (
        <CardFooter className="border-t pt-4">
          <Button variant="ghost" size="sm" className="w-full" asChild>
            <Link href="/dashboard/conversations">
              View all conversations
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

function RecentConversationsEmpty({
  chatbotCount,
  liveBotCount,
  firstChatbotId,
}: {
  chatbotCount: number;
  liveBotCount: number;
  firstChatbotId?: string;
}) {
  const noBots = chatbotCount === 0;
  const hasDraftOnly = chatbotCount > 0 && liveBotCount === 0;

  return (
    <div className="flex flex-1 flex-col justify-center rounded-xl border border-dashed bg-muted/20 px-6 py-10">
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        <div className="mb-4 rounded-full bg-primary/10 p-4">
          <MessageSquare className="h-8 w-8 text-primary" aria-hidden />
        </div>
        <h3 className="text-lg font-semibold">No conversations yet</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          {noBots
            ? "Create a chatbot, add knowledge, and embed it on your site. Messages from visitors will show up here."
            : hasDraftOnly
              ? "Your chatbot is still in draft. Publish it and add the embed code to start receiving messages."
              : "Publish your chatbot and share the embed link. Visitor chats will appear here as they come in."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {noBots ? (
            <Button asChild>
              <Link href="/dashboard/chatbots/new">
                <Bot className="mr-2 h-4 w-4" aria-hidden />
                Create your first chatbot
              </Link>
            </Button>
          ) : hasDraftOnly && firstChatbotId ? (
            <>
              <Button asChild>
                <Link href={`/dashboard/chatbots/${firstChatbotId}/builder?step=5`}>
                  <Rocket className="mr-2 h-4 w-4" aria-hidden />
                  Publish chatbot
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/dashboard/chatbots/${firstChatbotId}/embed`}>Get embed code</Link>
              </Button>
            </>
          ) : firstChatbotId ? (
            <Button asChild>
              <Link href={`/dashboard/chatbots/${firstChatbotId}/embed`}>
                View embed code
              </Link>
            </Button>
          ) : null}
        </div>

        <ul className="mt-8 w-full space-y-2 text-left text-sm text-muted-foreground">
          <li className="flex items-center gap-2 rounded-lg border bg-card/60 px-3 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
              1
            </span>
            Train your bot on FAQs and website content
          </li>
          <li className="flex items-center gap-2 rounded-lg border bg-card/60 px-3 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
              2
            </span>
            Embed the widget on your site
          </li>
          <li className="flex items-center gap-2 rounded-lg border bg-card/60 px-3 py-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
              3
            </span>
            Review conversations and captured leads
          </li>
        </ul>
      </div>
    </div>
  );
}
