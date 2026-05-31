export type BillingInterval = "monthly" | "yearly";

export const DEFAULT_BILLING_INTERVAL: BillingInterval = "monthly";

/** Paid yearly = 10 months (2 months free vs monthly × 12). */
export const YEARLY_MONTHS_PAID = 10;

export const YEARLY_SAVINGS_LABEL = "2 months free";

export function parseBillingInterval(
  value: string | null | undefined
): BillingInterval {
  return value === "yearly" ? "yearly" : "monthly";
}

export function billingIntervalQueryParam(
  interval: BillingInterval
): string | null {
  return interval === "yearly" ? "yearly" : null;
}

/** Stripe may have a yearly price while still billing monthly (flexible mode). */
export function getEffectiveBillingInterval(
  stripeInterval: BillingInterval | null,
  needsBillingPeriodRepair: boolean
): BillingInterval | null {
  if (needsBillingPeriodRepair && stripeInterval === "yearly") {
    return "monthly";
  }
  return stripeInterval;
}
