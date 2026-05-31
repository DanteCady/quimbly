import type Stripe from "stripe";
import { getPlanTier } from "@/lib/plans";
import { resolvePlanIdForSubscription } from "@/lib/stripe-subscription-sync";
import { getStripe } from "@/services/stripe";

const ACTIVE_STATUSES = ["active", "trialing"] as const;

const SECONDS_PER_DAY = 86_400;

function subscriptionPeriodDays(sub: Stripe.Subscription): number | null {
  const item = sub.items.data[0];
  if (!item?.current_period_start || !item?.current_period_end) return null;
  return (item.current_period_end - item.current_period_start) / SECONDS_PER_DAY;
}

/** Yearly price on a ~monthly period (or the reverse) — proration-only, no full annual charge. */
export function subscriptionHasMismatchedBillingPeriod(
  sub: Stripe.Subscription
): boolean {
  const item = sub.items.data[0];
  const interval = item?.price?.recurring?.interval;
  const days = subscriptionPeriodDays(sub);
  if (!interval || days == null) return false;

  if (interval === "year") return days < 300;
  if (interval === "month") return days > 40;
  return false;
}

function subscriptionPeriodMatchesPrice(sub: Stripe.Subscription): boolean {
  return !subscriptionHasMismatchedBillingPeriod(sub);
}

function subscriptionPrimaryScore(sub: Stripe.Subscription): number {
  let score = 0;
  if (subscriptionPeriodMatchesPrice(sub)) score += 1_000;
  return score + sub.created;
}

export async function listActiveCustomerSubscriptions(
  customerId: string
): Promise<Stripe.Subscription[]> {
  const stripe = getStripe();
  const results: Stripe.Subscription[] = [];

  for (const status of ACTIVE_STATUSES) {
    let startingAfter: string | undefined;

    do {
      const page = await stripe.subscriptions.list({
        customer: customerId,
        status,
        limit: 100,
        ...(startingAfter ? { starting_after: startingAfter } : {}),
      });
      results.push(...page.data);
      startingAfter = page.has_more ? page.data[page.data.length - 1]?.id : undefined;
    } while (startingAfter);
  }

  return results;
}

export function pickPrimarySubscription(
  subscriptions: Stripe.Subscription[],
  preferredId?: string | null
): Stripe.Subscription | null {
  if (subscriptions.length === 0) return null;

  if (preferredId) {
    const preferred = subscriptions.find((sub) => sub.id === preferredId);
    if (preferred) return preferred;
  }

  return subscriptions.reduce((best, sub) => {
    const bestPlan = resolvePlanIdForSubscription(best);
    const subPlan = resolvePlanIdForSubscription(sub);
    const tierDiff = getPlanTier(subPlan) - getPlanTier(bestPlan);

    if (tierDiff > 0) return sub;
    if (tierDiff < 0) return best;
    return subscriptionPrimaryScore(sub) > subscriptionPrimaryScore(best) ? sub : best;
  });
}

export function customerIdFromSubscription(
  subscription: Stripe.Subscription
): string | null {
  if (typeof subscription.customer === "string") return subscription.customer;
  return subscription.customer?.id ?? null;
}

export async function cancelOtherCustomerSubscriptions(
  customerId: string,
  keepSubscriptionId: string
): Promise<string[]> {
  const active = await listActiveCustomerSubscriptions(customerId);
  const stripe = getStripe();
  const canceled: string[] = [];

  for (const sub of active) {
    if (sub.id === keepSubscriptionId) continue;
    await stripe.subscriptions.cancel(sub.id);
    canceled.push(sub.id);
  }

  return canceled;
}
