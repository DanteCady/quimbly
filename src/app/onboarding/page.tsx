import { createClient, getProfile } from "@/lib/supabase/server";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import {
  resolveOnboardingStep,
  type SubscriptionSnapshot,
} from "@/lib/onboarding/access";
import {
  getEffectiveStep,
  parseOnboardingState,
  type OnboardingState,
} from "@/lib/onboarding/config";
import { isPaidPlan, type PaidPlanId } from "@/lib/plans";
import { parseBillingInterval } from "@/lib/billing-interval";
import { hasOnboardingPaymentMethod } from "@/services/stripe-payment-methods";
import type { PlanId } from "@/types/database";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; plan?: string; interval?: string; payment?: string }>;
}) {
  const profile = await getProfile();
  if (!profile) return null;

  const params = await searchParams;
  const supabase = await createClient();

  let state = parseOnboardingState(profile.onboarding_state);
  const planParam = params.plan;
  const intervalParam = parseBillingInterval(params.interval);

  if (
    planParam &&
    isPaidPlan(planParam as PlanId) &&
    !state.selected_plan
  ) {
    const paidPlan = planParam as PaidPlanId;
    const nextState: OnboardingState = {
      ...state,
      selected_plan: paidPlan,
      billing_interval: intervalParam,
    };
    await supabase
      .from("profiles")
      .update({
        onboarding_state: nextState,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);
    state = nextState;
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan, status, stripe_subscription_id")
    .eq("user_id", profile.id)
    .maybeSingle();

  const subscriptionSnapshot: SubscriptionSnapshot | null = subscription
    ? {
        plan: subscription.plan,
        status: subscription.status,
        stripe_subscription_id: subscription.stripe_subscription_id,
      }
    : null;

  const checkoutSuccess = params.checkout === "success" || params.payment === "success";
  const checkoutCanceled = params.checkout === "canceled";

  const hasPaymentMethod = profile.stripe_customer_id
    ? await hasOnboardingPaymentMethod(profile.stripe_customer_id)
    : false;

  const resolved = resolveOnboardingStep(profile, subscriptionSnapshot, state, {
    checkoutSuccess,
    hasPaymentMethod,
  });

  const step = checkoutCanceled
    ? "plan"
    : resolved.step ?? getEffectiveStep(state);

  if (resolved.step !== state.step) {
    await supabase
      .from("profiles")
      .update({
        onboarding_state: resolved,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);
    state = resolved;
  }

  return (
    <OnboardingWizard
      step={step}
      state={state}
      profile={{
        full_name: profile.full_name,
        company_name: profile.company_name,
        plan: profile.plan,
      }}
      checkoutSuccess={checkoutSuccess}
      checkoutCanceled={checkoutCanceled}
    />
  );
}
