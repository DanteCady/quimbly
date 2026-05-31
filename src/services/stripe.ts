import Stripe from "stripe";
import {
  getAgencyLiveBotPriceEnvKey,
  getStripePriceEnvKey,
  isPaidPlan,
  type PaidPlanId,
} from "@/lib/plans";
import type { PlanId } from "@/types/database";
import { getAppUrl } from "@/lib/utils";
import type { BillingInterval } from "@/lib/billing-interval";
import { DEFAULT_BILLING_INTERVAL } from "@/lib/billing-interval";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-05-27.dahlia",
    });
  }
  return stripe;
}

export function getPriceId(
  planId: PaidPlanId,
  interval: BillingInterval = "monthly"
): string {
  const envKey = getStripePriceEnvKey(planId, interval);
  const priceId = process.env[envKey];
  if (!priceId) {
    throw new Error(`Missing Stripe price for ${planId} (${interval})`);
  }
  return priceId;
}

export function getAgencyLiveBotPriceId(): string | null {
  const priceId = process.env[getAgencyLiveBotPriceEnvKey()]?.trim();
  if (!priceId || priceId.endsWith("_id")) return null;
  return priceId;
}

function liveBotItemFromSubscription(subscription: Stripe.Subscription) {
  const priceId = getAgencyLiveBotPriceId();
  if (!priceId) return null;

  return (
    subscription.items.data.find((item) => item.price.id === priceId) ?? null
  );
}

export async function syncLiveBotLicensesFromSubscription(
  subscription: Stripe.Subscription,
  _userId: string
): Promise<void> {
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const supabase = createServiceClient();
  const item = liveBotItemFromSubscription(subscription);
  const licenses = item?.quantity ?? 0;

  await supabase
    .from("subscriptions")
    .update({
      live_chatbot_licenses: licenses,
      stripe_live_bot_item_id: item?.id ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_subscription_id", subscription.id);
}

export async function setLiveChatbotLicenseQuantity(
  userId: string,
  quantity: number
): Promise<number> {
  if (quantity < 0) {
    throw new Error("License quantity cannot be negative.");
  }

  const priceId = getAgencyLiveBotPriceId();
  if (!priceId) {
    throw new Error(
      "Agency live bot billing is not configured. Set STRIPE_PRICE_AGENCY_LIVE_BOT."
    );
  }

  const { createServiceClient } = await import("@/lib/supabase/admin");
  const supabase = createServiceClient();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id, stripe_live_bot_item_id, status")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!subscription?.stripe_subscription_id) {
    throw new Error("An active Agency subscription is required to add live bot licenses.");
  }

  const stripeClient = getStripe();
  const stripeSub = await stripeClient.subscriptions.retrieve(
    subscription.stripe_subscription_id
  );
  const existing = liveBotItemFromSubscription(stripeSub);

  if (quantity === 0) {
    if (existing) {
      await stripeClient.subscriptionItems.del(existing.id);
    }
  } else if (existing) {
    await stripeClient.subscriptionItems.update(existing.id, { quantity });
  } else {
    await stripeClient.subscriptionItems.create({
      subscription: subscription.stripe_subscription_id,
      price: priceId,
      quantity,
    });
  }

  const refreshed = await stripeClient.subscriptions.retrieve(
    subscription.stripe_subscription_id
  );
  await syncLiveBotLicensesFromSubscription(refreshed, userId);

  const item = liveBotItemFromSubscription(refreshed);
  return item?.quantity ?? 0;
}

export async function addLiveChatbotLicense(userId: string): Promise<number> {
  const current = await (async () => {
    const { createServiceClient } = await import("@/lib/supabase/admin");
    const supabase = createServiceClient();
    const { data } = await supabase
      .from("subscriptions")
      .select("live_chatbot_licenses")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return data?.live_chatbot_licenses ?? 0;
  })();

  return setLiveChatbotLicenseQuantity(userId, current + 1);
}

export async function createCheckoutSession(
  userId: string,
  email: string,
  planId: PlanId,
  customerId?: string | null,
  urls?: { successUrl: string; cancelUrl: string },
  interval: BillingInterval = DEFAULT_BILLING_INTERVAL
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
    line_items: [{ price: getPriceId(planId, interval), quantity: 1 }],
    success_url: urls?.successUrl ?? `${getAppUrl()}/dashboard/billing?success=true`,
    cancel_url: urls?.cancelUrl ?? `${getAppUrl()}/pricing?canceled=true`,
    metadata: { userId, planId, billingInterval: interval },
  });

  return { sessionId: session.id, url: session.url, customerId: customer };
}

export async function createBillingPortalSession(customerId: string) {
  const session = await getStripe().billingPortal.sessions.create({
    customer: customerId,
    return_url: `${getAppUrl()}/dashboard/billing`,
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

  const item = liveBotItemFromSubscription(subscription);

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
      live_chatbot_licenses: item?.quantity ?? 0,
      stripe_live_bot_item_id: item?.id ?? null,
    },
    { onConflict: "stripe_subscription_id" }
  );

  await supabase
    .from("profiles")
    .update({ plan: planId, stripe_customer_id: subscription.customer as string })
    .eq("id", userId);
}
