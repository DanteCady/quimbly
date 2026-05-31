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
import {
  cancelOtherCustomerSubscriptions,
  customerIdFromSubscription,
  subscriptionHasMismatchedBillingPeriod,
} from "@/services/stripe-subscriptions";
import {
  isFlexibleBillingSubscription,
  replaceSubscriptionWithClassicBilling,
} from "@/services/stripe-subscription-replace";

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
): Promise<{ amountCharged: number; currency: string }> {
  const stripe = getStripe();
  const sub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
  const baseItem = findBaseSubscriptionItem(sub.items.data);

  if (!baseItem) {
    throw new Error("Could not find your plan on the current subscription.");
  }

  const targetPriceId = getPriceId(targetPlanId, interval);
  const [currentPrice, targetPrice] = await Promise.all([
    stripe.prices.retrieve(baseItem.price.id),
    stripe.prices.retrieve(targetPriceId),
  ]);

  const isIntervalChange =
    currentPrice.recurring?.interval !== targetPrice.recurring?.interval;

  if (
    isIntervalChange ||
    (isFlexibleBillingSubscription(sub) &&
      subscriptionHasMismatchedBillingPeriod(sub))
  ) {
    return replaceSubscriptionWithClassicBilling(
      userId,
      stripeSubscriptionId,
      targetPlanId,
      interval
    );
  }

  const updated = await stripe.subscriptions.update(stripeSubscriptionId, {
    items: [
      {
        id: baseItem.id,
        price: targetPriceId,
      },
    ],
    proration_behavior: "always_invoice",
    payment_behavior: "error_if_incomplete",
    expand: ["latest_invoice"],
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

  const customerId = customerIdFromSubscription(updated);
  if (customerId) {
    await cancelOtherCustomerSubscriptions(customerId, updated.id);
  }

  const invoice = updated.latest_invoice;
  if (invoice && typeof invoice !== "string") {
    if (invoice.status === "open" && invoice.amount_due > 0) {
      throw new Error(
        "Your plan was updated but payment did not go through. Add or update your default card under Payment methods, then try again."
      );
    }

    return {
      amountCharged: invoice.amount_paid ?? 0,
      currency: invoice.currency ?? "usd",
    };
  }

  return { amountCharged: 0, currency: "usd" };
}
