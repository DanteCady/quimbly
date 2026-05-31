import type Stripe from "stripe";
import type { BillingInterval } from "@/lib/billing-interval";
import type { PaidPlanId } from "@/lib/plans";
import {
  getAgencyLiveBotPriceId,
  getPriceId,
  getStripe,
  syncSubscriptionFromStripe,
} from "@/services/stripe";
import {
  cancelOtherCustomerSubscriptions,
  customerIdFromSubscription,
} from "@/services/stripe-subscriptions";

function liveBotItemFromSubscription(sub: Stripe.Subscription) {
  const priceId = getAgencyLiveBotPriceId();
  if (!priceId) return null;
  return sub.items.data.find((item) => item.price.id === priceId) ?? null;
}

async function resolveDefaultPaymentMethodId(
  customerId: string
): Promise<string> {
  const customer = await getStripe().customers.retrieve(customerId);
  if (customer.deleted) {
    throw new Error("Stripe customer not found.");
  }

  const defaultPm = customer.invoice_settings?.default_payment_method;
  const paymentMethodId =
    typeof defaultPm === "string" ? defaultPm : defaultPm?.id ?? null;

  if (!paymentMethodId) {
    throw new Error(
      "Add a default payment method under Payment methods before changing billing interval."
    );
  }

  return paymentMethodId;
}

/** Classic-mode subscription — required for monthly ↔ yearly switches to charge correctly. */
export async function replaceSubscriptionWithClassicBilling(
  userId: string,
  oldSubscriptionId: string,
  targetPlanId: PaidPlanId,
  interval: BillingInterval
): Promise<{ amountCharged: number; currency: string }> {
  const stripe = getStripe();
  const oldSub = await stripe.subscriptions.retrieve(oldSubscriptionId);
  const customerId = customerIdFromSubscription(oldSub);

  if (!customerId) {
    throw new Error("Could not resolve Stripe customer for this subscription.");
  }

  const defaultPaymentMethodId = await resolveDefaultPaymentMethodId(customerId);
  const liveBotItem = liveBotItemFromSubscription(oldSub);

  const items: Stripe.SubscriptionCreateParams.Item[] = [
    { price: getPriceId(targetPlanId, interval), quantity: 1 },
  ];

  if (liveBotItem && targetPlanId === "agency") {
    items.push({
      price: liveBotItem.price.id,
      quantity: liveBotItem.quantity ?? 1,
    });
  }

  const newSub = await stripe.subscriptions.create({
    customer: customerId,
    items,
    billing_mode: { type: "classic" },
    default_payment_method: defaultPaymentMethodId,
    metadata: {
      userId,
      planId: targetPlanId,
      billingInterval: interval,
    },
    payment_behavior: "error_if_incomplete",
    expand: ["latest_invoice"],
  });

  await stripe.subscriptions.cancel(oldSubscriptionId);
  await cancelOtherCustomerSubscriptions(customerId, newSub.id);

  await syncSubscriptionFromStripe(newSub, {
    userId,
    planId: targetPlanId,
  });

  const invoice = newSub.latest_invoice;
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

export function isFlexibleBillingSubscription(
  subscription: Stripe.Subscription
): boolean {
  return subscription.billing_mode?.type === "flexible";
}
