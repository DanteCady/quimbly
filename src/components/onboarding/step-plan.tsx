"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Lock } from "lucide-react";
import { selectFreePlan, startOnboardingCheckout } from "@/lib/actions/onboarding";
import { BillingIntervalToggle } from "@/components/marketing/billing-interval-toggle";
import { PlanPriceDisplay } from "@/components/marketing/plan-price-display";
import { PLAN_HIGHLIGHTS } from "@/lib/plan-comparison";
import {
  DEFAULT_BILLING_INTERVAL,
  type BillingInterval,
} from "@/lib/billing-interval";
import { PAID_PLAN_ORDER, PLANS } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlanId } from "@/types/database";
import type { PaidPlanId } from "@/lib/plans";

interface StepPlanProps {
  selectedPlan?: PlanId;
  billingInterval?: BillingInterval;
  checkoutCanceled?: boolean;
}

export function StepPlan({
  selectedPlan,
  billingInterval: initialInterval,
  checkoutCanceled,
}: StepPlanProps) {
  const [pending, startTransition] = useTransition();
  const [interval, setInterval] = useState<BillingInterval>(
    initialInterval ?? DEFAULT_BILLING_INTERVAL
  );
  const [error, setError] = useState<string | null>(
    checkoutCanceled ? "Checkout was canceled. Pick a plan when you're ready." : null
  );
  const [highlight, setHighlight] = useState<PlanId>(selectedPlan ?? "pro");

  const freePlan = PLANS.free;

  function handleCheckout(planId: PaidPlanId) {
    setError(null);
    setHighlight(planId);
    startTransition(async () => {
      try {
        const result = await startOnboardingCheckout(planId, interval);
        if (result.url) window.location.href = result.url;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not start checkout.");
      }
    });
  }

  function handleFree() {
    setError(null);
    setHighlight("free");
    startTransition(async () => {
      try {
        await selectFreePlan();
        window.location.href = "/onboarding";
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <div className="space-y-5">
      <BillingIntervalToggle value={interval} onChange={setInterval} />

      <div className="grid gap-3 md:grid-cols-2">
        <div
          className={cn(
            "flex flex-col rounded-2xl border bg-card p-4 transition",
            highlight === "free"
              ? "gradient-border border-transparent shadow-lg shadow-q-purple/10"
              : "border-border hover:border-q-purple/20"
          )}
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-q-purple">
            {freePlan.audience}
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold">{freePlan.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{freePlan.summary}</p>
          <div className="mt-3">
            <PlanPriceDisplay plan={freePlan} interval="monthly" size="sm" />
          </div>
          <ul className="mt-3 flex-1 space-y-2">
            {PLAN_HIGHLIGHTS.free.map((feature) => (
              <li key={feature} className="flex gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-q-purple" />
                {feature}
              </li>
            ))}
          </ul>
          <Button
            type="button"
            className="mt-4 h-11 w-full btn-outline"
            disabled={pending}
            onClick={handleFree}
          >
            {pending && highlight === "free" ? "Continuing…" : "Start with Free"}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Card required — not charged today
          </p>
        </div>

        {PAID_PLAN_ORDER.map((planId) => {
          const plan = PLANS[planId];
          const featured = planId === "pro";
          const active = highlight === planId;

          return (
            <div
              key={planId}
              className={cn(
                "flex flex-col rounded-2xl border bg-card p-4 transition",
                featured && "md:col-span-2",
                active
                  ? "gradient-border border-transparent shadow-lg shadow-q-purple/10"
                  : "border-border hover:border-q-purple/20"
              )}
            >
              {featured && (
                <span className="mb-2 w-fit rounded-full bg-gradient-to-r from-q-cyan to-q-purple px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  Most popular
                </span>
              )}
              <p className="text-[10px] font-semibold uppercase tracking-wider text-q-purple">
                {plan.audience}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.summary}</p>
              <div className="mt-3">
                <PlanPriceDisplay plan={plan} interval={interval} size="sm" />
              </div>
              <ul className="mt-3 flex-1 space-y-2">
                {PLAN_HIGHLIGHTS[planId].slice(0, 4).map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-q-purple" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                type="button"
                className={cn("mt-4 h-11 w-full", featured ? "btn-brand" : "btn-outline")}
                disabled={pending}
                onClick={() => handleCheckout(planId)}
              >
                {pending && active ? "Redirecting to Stripe…" : `Start with ${plan.name}`}
              </Button>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-dashed bg-muted/20 p-4 text-center">
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Lock className="h-3.5 w-3.5" aria-hidden />
          All plans require a card on file — secure checkout via Stripe
        </p>
        <Link
          href="/pricing#compare"
          className="mt-2 inline-block text-sm font-medium text-q-purple hover:text-q-magenta"
        >
          Compare all features
        </Link>
      </div>

      {error && (
        <p className="text-center text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
