"use client";

import { useTransition } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { consolidateBillingSubscriptions } from "@/lib/actions/billing";
import { Button } from "@/components/ui/button";

export function BillingDuplicateSubscriptionsBanner({
  duplicateCount,
}: {
  duplicateCount: number;
}) {
  const [pending, startTransition] = useTransition();

  if (duplicateCount <= 1) return null;

  return (
    <div
      className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-4 text-sm"
      role="alert"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
          <div>
            <p className="font-medium text-foreground">
              Multiple active subscriptions detected ({duplicateCount})
            </p>
            <p className="mt-1 text-muted-foreground">
              Stripe is billing more than one plan at once. Keep your primary plan and cancel
              the extras immediately.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="shrink-0 border-amber-500/40"
          disabled={pending}
          onClick={() => {
            startTransition(async () => {
              await consolidateBillingSubscriptions();
              window.location.href = "/dashboard/billing?success=true&consolidated=true";
            });
          }}
        >
          {pending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Fixing…
            </>
          ) : (
            "Keep one plan only"
          )}
        </Button>
      </div>
    </div>
  );
}
