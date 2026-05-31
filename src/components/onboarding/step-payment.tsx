"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { CreditCard, Loader2, Lock } from "lucide-react";
import {
  beginOnboardingPaymentSetup,
  confirmOnboardingPaymentMethod,
  syncWelcomeAfterCheckout,
} from "@/lib/actions/onboarding";
import { PLANS } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import type { PlanId } from "@/types/database";

interface StepPaymentProps {
  selectedPlan: PlanId;
  checkoutPending?: boolean;
}

function PaymentForm({ selectedPlan }: { selectedPlan: PlanId }) {
  const stripe = useStripe();
  const elements = useElements();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isFree = selectedPlan === "free";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;

    setError(null);
    startTransition(async () => {
      const result = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/onboarding?payment=success`,
        },
        redirect: "if_required",
      });

      if (result.error) {
        setError(result.error.message ?? "Could not save this card.");
        return;
      }

      try {
        await confirmOnboardingPaymentMethod();
        window.location.href = "/onboarding";
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-lg border border-border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
        {isFree ? (
          <>
            You selected <span className="font-medium text-foreground">Free</span> — your
            card secures your account and makes upgrades seamless.{" "}
            <span className="font-medium text-foreground">No charge today.</span>
          </>
        ) : (
          <>
            Checkout complete for{" "}
            <span className="font-medium text-foreground">{PLANS[selectedPlan]?.name}</span>.
            Confirm your default card below to unlock your workspace.
          </>
        )}
      </div>

      <PaymentElement options={{ layout: "tabs" }} />

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="btn-brand h-11 w-full" disabled={!stripe || pending}>
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving card…
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            {isFree ? "Save card & continue" : "Confirm card & continue"}
          </>
        )}
      </Button>

      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Lock className="h-3.5 w-3.5" aria-hidden />
        Secure payments powered by Stripe
      </p>
    </form>
  );
}

export function StepPayment({ selectedPlan, checkoutPending }: StepPaymentProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activating, setActivating] = useState(checkoutPending ?? false);

  const stripePromise = useMemo(
    () => loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""),
    []
  );

  useEffect(() => {
    if (!checkoutPending) return;

    let cancelled = false;

    async function pollCheckout() {
      const result = await syncWelcomeAfterCheckout();
      if (cancelled) return;

      if (result.ready && "hasPaymentMethod" in result && result.hasPaymentMethod) {
        window.location.href = "/onboarding";
        return;
      }

      if (result.ready && "needsPaymentMethod" in result) {
        setActivating(false);
        return;
      }

      setTimeout(pollCheckout, 2500);
    }

    void pollCheckout();
    return () => {
      cancelled = true;
    };
  }, [checkoutPending]);

  useEffect(() => {
    if (activating) return;

    let cancelled = false;
    beginOnboardingPaymentSetup()
      .then((result) => {
        if (!cancelled) setClientSecret(result.clientSecret);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Could not load payment form.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activating]);

  if (activating) {
    return (
      <div
        className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground"
        role="status"
      >
        <Loader2 className="h-8 w-8 animate-spin text-q-purple" />
        <p>Payment received — activating your plan…</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <p className="text-center text-sm text-destructive" role="alert">
        {loadError}
      </p>
    );
  }

  if (!clientSecret) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-q-purple" />
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: { theme: "stripe" },
      }}
    >
      <PaymentForm selectedPlan={selectedPlan} />
    </Elements>
  );
}
