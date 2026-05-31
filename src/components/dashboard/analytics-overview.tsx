import { createClient } from "@/lib/supabase/server";
import { formatNumber } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface AnalyticsOverviewProps {
  userId: string;
  messageLimit: number;
  messagesUsed: number;
}

export async function AnalyticsOverview({
  userId,
  messageLimit,
  messagesUsed,
}: AnalyticsOverviewProps) {
  const supabase = await createClient();

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { data: chatbots } = await supabase
    .from("chatbots")
    .select("id")
    .eq("user_id", userId);
  const chatbotIds = chatbots?.map((c) => c.id) ?? [];

  const [fallbackRes, topQuestionsRes, convCountRes] = await Promise.all([
    chatbotIds.length
      ? supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("is_fallback", true)
          .gte("created_at", startOfMonth.toISOString())
          .in("chatbot_id", chatbotIds)
      : Promise.resolve({ count: 0 }),
    supabase
      .from("unanswered_questions")
      .select("question")
      .eq("user_id", userId)
      .eq("resolved", false)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startOfMonth.toISOString()),
  ]);

  const usagePct =
    Number.isFinite(messageLimit) && messageLimit > 0
      ? Math.min(100, (messagesUsed / messageLimit) * 100)
      : 0;
  const fallbackCount = fallbackRes.count ?? 0;
  const conversations = convCountRes.count ?? 0;
  const fallbackRate =
    messagesUsed > 0 ? Math.round((fallbackCount / messagesUsed) * 100) : 0;

  const questionCounts = new Map<string, number>();
  for (const q of topQuestionsRes.data ?? []) {
    const key = q.question.slice(0, 80);
    questionCounts.set(key, (questionCounts.get(key) ?? 0) + 1);
  }
  const topQuestions = [...questionCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
        <CardDescription>Performance this month</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Message usage</span>
            <span className="font-medium">
              {formatNumber(messagesUsed)} / {formatNumber(messageLimit)}
            </span>
          </div>
          <Progress value={usagePct} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Conversations</p>
            <p className="text-2xl font-bold">{formatNumber(conversations)}</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Fallback rate</p>
            <p className="text-2xl font-bold">{fallbackRate}%</p>
          </div>
        </div>

        {topQuestions.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Top unanswered questions</p>
            <ul className="space-y-2">
              {topQuestions.map(([question, count]) => (
                <li
                  key={question}
                  className="flex justify-between gap-2 text-sm text-muted-foreground"
                >
                  <span className="truncate">{question}</span>
                  <span className="shrink-0">{count}×</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
