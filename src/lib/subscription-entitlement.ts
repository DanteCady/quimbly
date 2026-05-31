import { createServiceClient } from "@/lib/supabase/admin";
import type { SubscriptionEntitlement } from "@/lib/effective-plan";
import type { PlanId } from "@/types/database";

export async function getSubscriptionEntitlement(
  userId: string
): Promise<SubscriptionEntitlement | null> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("plan, status, past_due_since")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) return null;

  return {
    plan: data.plan as PlanId,
    status: data.status,
    past_due_since: data.past_due_since ?? null,
  };
}
