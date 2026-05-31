import Stripe from "stripe";
import { getStripePriceEnvKey, isPaidPlan, type PaidPlanId } from "@/lib/plans";
import type { PlanId } from "@/types/database";
import { getAppUrl } from "@/lib/utils";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-05-27.dahlia",
    });
  }
  return stripe;
}

export function getPriceId(planId: PaidPlanId): string {
  const envKey = getStripePriceEnvKey(planId);
  const priceId = process.env[envKey];
  if (!priceId) throw new Error(`Missing Stripe price for ${planId}`);
  return priceId;
}

export async function createCheckoutSession(
  userId: string,
  email: string,
  planId: PlanId,
  customerId?: string | null,
  urls?: { successUrl: string; cancelUrl: string }
) {
  if (!isPaidPlan(planId)) {
    throw new Error("Free plan does not require checkout");
  }

  const stripeClient = getStripe();
  let customer = customerId;

  if (!customer) {
    const created = await stripeClient.customers.create({ email, metadata: { userId } });
    customer = created.id;
  }

  const session = await stripeClient.checkout.sessions.create({
    customer,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: getPriceId(planId), quantity: 1 }],
    success_url: urls?.successUrl ?? `${getAppUrl()}/dashboard/billing?success=true`,
    cancel_url: urls?.cancelUrl ?? `${getAppUrl()}/pricing?canceled=true`,
    metadata: { userId, planId },
  });

  return { sessionId: session.id, url: session.url, customerId: customer };
}

export async function createBillingPortalSession(customerId: string) {
  const session = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: `${getAppUrl()}/dashboard/settings`,
  });
  return session.url;
}

export async function syncSubscriptionFromStripe(
  subscription: Stripe.Subscription
): Promise<void> {
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const supabase = createServiceClient();
  const userId = subscription.metadata.userId;
  const planId = (subscription.metadata.planId ?? "starter") as PlanId;

  if (!userId) return;

  const sub = subscription as Stripe.Subscription & {
    current_period_start: number;
    current_period_end: number;
  };

  await supabase.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer as string,
      status: subscription.status,
      plan: planId,
      current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
      current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
    },
    { onConflict: "stripe_subscription_id" }
  );

  await supabase
    .from("profiles")
    .update({ plan: planId, stripe_customer_id: subscription.customer as string })
    .eq("id", userId);
}
