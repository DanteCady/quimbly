import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";
import { relationName } from "@/lib/supabase/helpers";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ExportButton } from "@/components/dashboard/export-button";
import { UnansweredActions } from "@/components/dashboard/unanswered-actions";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HelpCircle } from "lucide-react";

export default async function UnansweredPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("unanswered_questions")
    .select("*, chatbots(name)")
    .eq("user_id", profile.id)
    .eq("resolved", false)
    .order("created_at", { ascending: false })
    .limit(100);

  const questions = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Questions your chatbot couldn&apos;t answer. Turn them into FAQs to improve responses.
        </p>
        <ExportButton href="/api/export/unanswered" />
      </div>

      {questions.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No unanswered questions"
          description="When your bot can't find an answer, questions appear here for review."
          actionLabel="View chatbots"
          actionHref="/dashboard/chatbots"
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Unanswered questions</CardTitle>
            <CardDescription>{questions.length} pending review</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((q) => (
              <div
                key={q.id}
                className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{q.question}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">
                      {relationName(q.chatbots) ?? "Chatbot"}
                    </Badge>
                    <span>{formatDateTime(q.created_at)}</span>
                  </div>
                </div>
                <UnansweredActions
                  id={q.id}
                  chatbotId={q.chatbot_id}
                  question={q.question}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
