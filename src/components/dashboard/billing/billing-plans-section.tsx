"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { BillingIntervalToggle } from "@/components/marketing/billing-interval-toggle";
import { PlanPriceDisplay } from "@/components/marketing/plan-price-display";
import { BillingPlanActions } from "@/components/dashboard/billing/billing-plan-actions";
import { PLAN_HIGHLIGHTS } from "@/lib/plan-comparison";
import {
  DEFAULT_BILLING_INTERVAL,
  getEffectiveBillingInterval,
  type BillingInterval,
} from "@/lib/billing-interval";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PlanId } from "@/types/database";

interface BillingPlansSectionProps {
  currentPlanId: PlanId;
  currentBillingInterval: BillingInterval | null;
  needsBillingPeriodRepair: boolean;
  isDemo: boolean;
  hasStripeCustomer: boolean;
}

export function BillingPlansSection({
  currentPlanId,
  currentBillingInterval,
  needsBillingPeriodRepair,
  isDemo,
  hasStripeCustomer,
}: BillingPlansSectionProps) {
  const effectiveBillingInterval =
    getEffectiveBillingInterval(currentBillingInterval, needsBillingPeriodRepair) ??
    DEFAULT_BILLING_INTERVAL;
  const [interval, setInterval] = useState<BillingInterval>(effectiveBillingInterval);

  return (
    <section id="plans" className="scroll-mt-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight md:text-2xl">
            Change your plan
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Upgrade instantly with prorated billing. Switch to yearly anytime on your current
            plan — unused monthly time is credited. Downgrades take effect at renewal.
          </p>
        </div>
        <BillingIntervalToggle value={interval} onChange={setInterval} className="sm:justify-end" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {PLAN_ORDER.map((planId) => {
          const plan = PLANS[planId];
          const isCurrent = planId === currentPlanId;
          const featured = planId === "pro";

          return (
            <div
              key={planId}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-card p-5 transition hover:shadow-md",
                featured && "ring-1 ring-q-purple/30 shadow-lg shadow-q-purple/5",
                isCurrent && "gradient-border border-transparent"
              )}
            >
              {featured && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-q-cyan to-q-purple px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  Popular
                </span>
              )}

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-q-purple">
                    {plan.audience}
                  </p>
                  <h4 className="mt-1 font-display text-lg font-semibold">{plan.name}</h4>
                </div>
                {isCurrent && <Badge variant="secondary">Current</Badge>}
              </div>

              <p className="mt-2 text-sm text-muted-foreground">{plan.summary}</p>

              <div className="mt-4">
                <PlanPriceDisplay plan={plan} interval={interval} size="sm" />
              </div>

              <ul className="mt-4 flex-1 space-y-2">
                {PLAN_HIGHLIGHTS[planId].map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-q-purple" />
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <BillingPlanActions
                  planId={planId}
                  currentPlanId={currentPlanId}
                  currentBillingInterval={effectiveBillingInterval}
                  needsBillingPeriodRepair={needsBillingPeriodRepair}
                  isDemo={isDemo}
                  hasStripeCustomer={hasStripeCustomer}
                  featured={featured}
                  billingInterval={interval}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
