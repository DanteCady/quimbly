import type { BillingInterval } from "@/lib/billing-interval";
import {
  getStripePriceEnvKey,
  isPaidPlan,
  isPlanDowngrade,
  isPlanUpgrade,
  PAID_PLAN_ORDER,
  type PaidPlanId,
} from "@/lib/plans";
import type { PlanId } from "@/types/database";
import {
  getAgencyLiveBotPriceId,
  getPriceId,
  getStripe,
  syncSubscriptionFromStripe,
} from "@/services/stripe";

export function resolveIntervalFromPriceId(
  priceId: string
): BillingInterval | null {
  for (const planId of PAID_PLAN_ORDER) {
    for (const interval of ["monthly", "yearly"] as BillingInterval[]) {
      const configured = process.env[getStripePriceEnvKey(planId, interval)]?.trim();
      if (configured && configured === priceId) {
        return interval;
      }
    }
  }
  return null;
}

export function findBaseSubscriptionItem(
  items: Array<{ id: string; price: { id: string } }>
) {
  const liveBotPriceId = getAgencyLiveBotPriceId();
  return (
    items.find((item) => item.price.id !== liveBotPriceId) ?? items[0] ?? null
  );
}

export async function getSubscriptionBillingInterval(
  stripeSubscriptionId: string
): Promise<BillingInterval | null> {
  const sub = await getStripe().subscriptions.retrieve(stripeSubscriptionId);
  const baseItem = findBaseSubscriptionItem(sub.items.data);
  if (!baseItem) return null;
  return resolveIntervalFromPriceId(baseItem.price.id);
}

export function shouldProratePlanChange(
  currentPlan: PlanId,
  targetPlan: PaidPlanId,
  currentInterval: BillingInterval | null,
  targetInterval: BillingInterval
): boolean {
  if (!isPaidPlan(currentPlan)) return false;
  if (isPlanDowngrade(currentPlan, targetPlan)) return false;
  if (isPlanUpgrade(currentPlan, targetPlan)) return true;
  if (currentPlan === targetPlan && currentInterval && currentInterval !== targetInterval) {
    return true;
  }
  return false;
}

export async function changeSubscriptionPlanWithProration(
  userId: string,
  stripeSubscriptionId: string,
  targetPlanId: PaidPlanId,
  interval: BillingInterval
): Promise<void> {
  const stripe = getStripe();
  const sub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
  const baseItem = findBaseSubscriptionItem(sub.items.data);

  if (!baseItem) {
    throw new Error("Could not find your plan on the current subscription.");
  }

  const updated = await stripe.subscriptions.update(stripeSubscriptionId, {
    items: [
      {
        id: baseItem.id,
        price: getPriceId(targetPlanId, interval),
      },
    ],
    proration_behavior: "create_prorations",
    metadata: {
      ...sub.metadata,
      userId,
      planId: targetPlanId,
      billingInterval: interval,
    },
  });

  await syncSubscriptionFromStripe({
    ...updated,
    metadata: {
      ...updated.metadata,
      userId,
      planId: targetPlanId,
      billingInterval: interval,
    },
  });
}
