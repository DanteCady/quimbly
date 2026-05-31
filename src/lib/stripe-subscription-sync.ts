import type Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import { getStripePriceEnvKey, PAID_PLAN_ORDER, type PaidPlanId } from "@/lib/plans";
import type { BillingInterval } from "@/lib/billing-interval";
import type { PlanId } from "@/types/database";

export async function resolveUserIdForSubscription(
  subscription: Stripe.Subscription,
  hints?: { userId?: string | null; customerId?: string | null }
): Promise<string | null> {
  const fromMetadata =
    hints?.userId ??
    subscription.metadata?.userId ??
    subscription.metadata?.referenceId;

  if (fromMetadata) return fromMetadata;

  const customerId =
    hints?.customerId ??
    (typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer?.id);

  if (!customerId) return null;

  const supabase = createServiceClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();

  return profile?.id ?? null;
}

export function resolvePlanIdForSubscription(
  subscription: Stripe.Subscription,
  hint?: string | null
): PlanId {
  const fromMetadata = hint ?? subscription.metadata?.planId;
  if (fromMetadata && isPaidPlanId(fromMetadata)) {
    return fromMetadata;
  }

  for (const item of subscription.items.data) {
    const priceId = item.price.id;
    const matched = planIdFromStripePriceId(priceId);
    if (matched) return matched;
  }

  return "starter";
}

function planIdFromStripePriceId(priceId: string): PaidPlanId | null {
  for (const planId of PAID_PLAN_ORDER) {
    for (const interval of ["monthly", "yearly"] as BillingInterval[]) {
      const envKey = getStripePriceEnvKey(planId, interval);
      const configured = process.env[envKey]?.trim();
      if (configured && configured === priceId) {
        return planId;
      }
    }
  }
  return null;
}

function isPaidPlanId(value: string): value is PaidPlanId {
  return (PAID_PLAN_ORDER as readonly string[]).includes(value);
}

export async function retrieveSubscriptionForSync(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  const { getStripe } = await import("@/services/stripe");
  return getStripe().subscriptions.retrieve(subscriptionId, {
    expand: ["items.data.price"],
  });
}
