import type Stripe from "stripe";

/** Stripe API 2026+ stores period bounds on subscription items, not the subscription root. */
export function getSubscriptionPeriodBounds(subscription: Stripe.Subscription): {
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
} {
  const primaryItem = subscription.items?.data?.[0];
  const legacy = subscription as Stripe.Subscription & {
    current_period_start?: number;
    current_period_end?: number;
  };

  const startUnix =
    primaryItem?.current_period_start ?? legacy.current_period_start ?? null;
  const endUnix = primaryItem?.current_period_end ?? legacy.current_period_end ?? null;

  return {
    currentPeriodStart: unixToIso(startUnix),
    currentPeriodEnd: unixToIso(endUnix),
  };
}

function unixToIso(unix: number | null | undefined): string | null {
  if (typeof unix !== "number" || !Number.isFinite(unix)) return null;
  return new Date(unix * 1000).toISOString();
}
