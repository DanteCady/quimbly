import { isDemoEmail } from "@/lib/demo-account";
import {
  getEffectiveStep,
  type OnboardingState,
} from "@/lib/onboarding/config";
import { isPaidPlan } from "@/lib/plans";
import type { PlanId, Profile } from "@/types/database";

export interface SubscriptionSnapshot {
  plan: PlanId;
  status: string | null;
  stripe_subscription_id: string | null;
}

export function shouldRedirectToOnboarding(profile: Profile): boolean {
  if (isDemoEmail(profile.email)) return false;
  return !profile.onboarding_completed;
}

export function hasActivePaidAccess(
  profile: Profile,
  subscription: SubscriptionSnapshot | null
): boolean {
  if (isDemoEmail(profile.email)) return true;

  const plan = subscription?.plan ?? profile.plan;
  if (!isPaidPlan(plan)) return false;

  const status = subscription?.status ?? null;
  return status === "active" || status === "trialing";
}

export function canShowWelcomeStep(
  profile: Profile,
  subscription: SubscriptionSnapshot | null,
  state: OnboardingState
): boolean {
  if (isDemoEmail(profile.email)) return true;
  if (state.selected_plan === "free") return true;
  return hasActivePaidAccess(profile, subscription);
}

export function resolveOnboardingStep(
  profile: Profile,
  subscription: SubscriptionSnapshot | null,
  state: OnboardingState,
  checkoutSuccess: boolean
): OnboardingState {
  if (checkoutSuccess && canShowWelcomeStep(profile, subscription, state)) {
    return { ...state, step: "welcome" };
  }

  const step = getEffectiveStep(state);
  if (step === "welcome" && !canShowWelcomeStep(profile, subscription, state)) {
    return { ...state, step: "plan" };
  }

  return { ...state, step };
}
