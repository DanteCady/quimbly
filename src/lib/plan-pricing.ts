import type { BillingInterval } from "@/lib/billing-interval";
import { YEARLY_MONTHS_PAID } from "@/lib/billing-interval";
import type { PlanConfig } from "@/lib/plans";

export interface PlanPriceDisplay {
  primary: string;
  primarySuffix: string;
  secondary?: string;
  isFree: boolean;
  hasAddonPricing: boolean;
}

export function getPlanYearlyTotal(plan: PlanConfig): number {
  if (plan.yearlyPrice != null) return plan.yearlyPrice;
  if (plan.price === 0) return 0;
  return plan.price * YEARLY_MONTHS_PAID;
}

export function getEffectiveMonthlyFromYearly(yearlyTotal: number): number {
  return Math.round(yearlyTotal / 12);
}

export function getPlanPriceDisplay(
  plan: PlanConfig,
  interval: BillingInterval
): PlanPriceDisplay {
  const hasAddon = Boolean(plan.liveChatbotLicensing);

  if (plan.price === 0) {
    return {
      primary: "Free",
      primarySuffix: "",
      isFree: true,
      hasAddonPricing: false,
    };
  }

  if (interval === "monthly") {
    return {
      primary: `$${plan.price}`,
      primarySuffix: hasAddon ? "/mo+" : "/mo",
      isFree: false,
      hasAddonPricing: hasAddon,
    };
  }

  const yearly = getPlanYearlyTotal(plan);
  const effectiveMonthly = getEffectiveMonthlyFromYearly(yearly);

  return {
    primary: `$${effectiveMonthly}`,
    primarySuffix: hasAddon ? "/mo+" : "/mo",
    secondary: `Billed $${yearly.toLocaleString("en-US")}/year`,
    isFree: false,
    hasAddonPricing: hasAddon,
  };
}

export function formatPlanPriceLabel(
  plan: PlanConfig,
  interval: BillingInterval
): string {
  const display = getPlanPriceDisplay(plan, interval);
  if (display.isFree) return "Free";
  if (interval === "yearly" && display.secondary) {
    return display.secondary.replace("Billed ", "");
  }
  return `${display.primary}${display.primarySuffix}`;
}
