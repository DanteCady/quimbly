import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { getEmbedScript } from "@/lib/utils";
import { EmbedCode } from "@/components/chatbot/embed-code";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ChatbotEmbedPage({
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
    .select("id, name, status")
    .eq("id", id)
    .eq("user_id", profile.id)
    .single();

  if (!chatbot) notFound();

  const script = getEmbedScript(id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/dashboard/chatbots/${id}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to overview
        </Link>
      </Button>

      <div className="flex items-center gap-3">
        <h2 className="text-xl font-semibold">{chatbot.name}</h2>
        <Badge variant={chatbot.status === "live" ? "success" : "warning"}>
          {chatbot.status === "live" ? "Live" : "Draft — publish to activate"}
        </Badge>
      </div>

      <EmbedCode script={script} />

      <Card>
        <CardHeader>
          <CardTitle>Installation tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>1. Add the script to every page where you want the widget to appear.</p>
          <p>2. The widget loads asynchronously and won&apos;t block page rendering.</p>
          <p>3. Configure allowed domains in chatbot settings for production security.</p>
        </CardContent>
      </Card>

      {chatbot.status !== "live" && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30">
          <CardHeader>
            <CardTitle className="text-base">Not published yet</CardTitle>
            <CardDescription>
              Visitors won&apos;t see the widget until you publish your chatbot.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={`/dashboard/chatbots/${id}/builder?step=5`}>
                Go to publish step
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
