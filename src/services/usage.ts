import { resolvePlan, type PlanContext } from "@/lib/plans";
import { createServiceClient } from "@/lib/supabase/admin";

export async function getMonthlyMessageUsage(userId: string): Promise<number> {
  const supabase = createServiceClient();
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("usage_events")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("event_type", "message")
    .gte("created_at", startOfMonth.toISOString());

  return count ?? 0;
}

export async function trackMessageUsage(
  userId: string,
  chatbotId: string,
  quantity = 1
): Promise<void> {
  const supabase = createServiceClient();
  await supabase.from("usage_events").insert({
    user_id: userId,
    chatbot_id: chatbotId,
    event_type: "message",
    quantity,
  });
}

export async function checkMessageLimit(
  userId: string,
  context: PlanContext
): Promise<{ allowed: boolean; used: number; limit: number }> {
  const plan = resolvePlan(context);
  const used = await getMonthlyMessageUsage(userId);
  return {
    allowed: !Number.isFinite(plan.messagesPerMonth) || used < plan.messagesPerMonth,
    used,
    limit: plan.messagesPerMonth,
  };
}

export async function getChatbotCount(userId: string): Promise<number> {
  const supabase = createServiceClient();
  const { count } = await supabase
    .from("chatbots")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

export async function canCreateChatbot(
  userId: string,
  context: PlanContext
): Promise<{ allowed: boolean; count: number; limit: number }> {
  const plan = resolvePlan(context);
  const count = await getChatbotCount(userId);
  return {
    allowed: !Number.isFinite(plan.chatbots) || count < plan.chatbots,
    count,
    limit: plan.chatbots,
  };
}
