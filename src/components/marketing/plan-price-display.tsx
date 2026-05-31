import type { BillingInterval } from "@/lib/billing-interval";
import { getPlanPriceDisplay } from "@/lib/plan-pricing";
import type { PlanConfig } from "@/lib/plans";
import { cn } from "@/lib/utils";

interface PlanPriceDisplayProps {
  plan: PlanConfig;
  interval: BillingInterval;
  size?: "sm" | "lg";
  className?: string;
}

export function PlanPriceDisplay({
  plan,
  interval,
  size = "lg",
  className,
}: PlanPriceDisplayProps) {
  const pricing = getPlanPriceDisplay(plan, interval);
  const priceClass =
    size === "lg"
      ? "font-display text-4xl font-semibold tracking-tight"
      : "font-display text-3xl font-semibold tracking-tight";
  const suffixClass =
    size === "lg"
      ? "text-base font-normal text-q-muted"
      : "text-sm font-normal text-muted-foreground";

  if (pricing.isFree) {
    return <p className={cn(priceClass, className)}>Free</p>;
  }

  return (
    <div className={className}>
      <p className={priceClass}>
        {pricing.primary}
        <span className={suffixClass}>{pricing.primarySuffix}</span>
      </p>
      {pricing.secondary && (
        <p className="mt-1 text-xs text-muted-foreground">{pricing.secondary}</p>
      )}
      {pricing.hasAddonPricing && interval === "yearly" && (
        <p className="mt-1 text-xs text-muted-foreground">
          Extra live bots still billed at ${plan.liveChatbotLicensing!.licensePriceMonthly}/mo
        </p>
      )}
    </div>
  );
}
