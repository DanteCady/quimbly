"use client";

import { useTransition, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { openBillingPortal, startPlanCheckout } from "@/lib/actions/billing";
import {
  DEFAULT_BILLING_INTERVAL,
  type BillingInterval,
} from "@/lib/billing-interval";
import {
  isPaidPlan,
  isPlanDowngrade,
  isPlanUpgrade,
} from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PlanId } from "@/types/database";

interface BillingPlanActionsProps {
  planId: PlanId;
  currentPlanId: PlanId;
  isDemo: boolean;
  hasStripeCustomer: boolean;
  featured?: boolean;
  billingInterval?: BillingInterval;
}

export function BillingPlanActions({
  planId,
  currentPlanId,
  isDemo,
  hasStripeCustomer,
  featured,
  billingInterval = DEFAULT_BILLING_INTERVAL,
}: BillingPlanActionsProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isCurrent = planId === currentPlanId;

  function run(action: () => Promise<{ url: string }>) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        window.location.href = result.url;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  if (isDemo) {
    return (
      <Button variant="outline" className="w-full" disabled>
        Included in demo
      </Button>
    );
  }

  if (isCurrent) {
    return (
      <Button variant="outline" className="w-full" disabled>
        Current plan
      </Button>
    );
  }

  const upgrade = isPlanUpgrade(currentPlanId, planId);
  const downgrade = isPlanDowngrade(currentPlanId, planId);

  let label = "Select plan";
  let action: (() => Promise<{ url: string }>) | null = null;
  let variant: "default" | "outline" = featured ? "default" : "outline";

  if (planId === "free") {
    label = hasStripeCustomer ? "Downgrade in Stripe" : "Free plan";
    action = hasStripeCustomer ? openBillingPortal : null;
    variant = "outline";
  } else if (isPaidPlan(planId)) {
    if (upgrade || !isPaidPlan(currentPlanId)) {
      label = `Upgrade to ${planId.charAt(0).toUpperCase() + planId.slice(1)}`;
      action = () => startPlanCheckout(planId, billingInterval);
      variant = featured ? "default" : "outline";
    } else if (downgrade) {
      label = "Change in Stripe";
      action = hasStripeCustomer ? openBillingPortal : () => startPlanCheckout(planId);
      variant = "outline";
    }
  }

  if (!action) {
    return (
      <Button variant="outline" className="w-full" disabled>
        {label}
      </Button>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        className={cn("w-full", variant === "default" && "btn-brand")}
        variant={variant === "default" ? "default" : "outline"}
        disabled={pending}
        onClick={() => run(action!)}
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Redirecting…
          </>
        ) : (
          label
        )}
      </Button>
      {error && (
        <p className="text-center text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ManageBillingButton({
  hasStripeCustomer,
  isDemo,
}: {
  hasStripeCustomer: boolean;
  isDemo: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (isDemo || !hasStripeCustomer) return null;

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              const { url } = await openBillingPortal();
              window.location.href = url;
            } catch (err) {
              setError(err instanceof Error ? err.message : "Could not open billing portal.");
            }
          });
        }}
      >
        {pending ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <CreditCard className="mr-2 h-4 w-4" />
        )}
        Manage in Stripe
      </Button>
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
