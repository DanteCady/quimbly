import type { StripePlan } from "@better-auth/stripe";
import { PAID_PLAN_ORDER } from "@/lib/plans";
import { getStripePriceEnvKey } from "@/lib/plans";

export function getStripeAuthPlans(): StripePlan[] {
  return PAID_PLAN_ORDER.flatMap((planId) => {
    const priceId = process.env[getStripePriceEnvKey(planId)]?.trim();
    if (!priceId || priceId.endsWith("_id") || priceId.startsWith("prod_")) return [];
    return [{ name: planId, priceId }];
  });
}
