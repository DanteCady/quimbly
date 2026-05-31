import { isDemoEmail } from "@/lib/demo-account";
import { getPlan, type PlanContext } from "@/lib/plans";
import { isPaidPlan } from "@/lib/plans";
import type { PlanId } from "@/types/database";

export const SUBSCRIPTION_GRACE_DAYS = 7;

export interface SubscriptionEntitlement {
  plan: PlanId;
  status: string | null;
  past_due_since: string | null;
}

function gracePeriodExpired(pastDueSince: string | null): boolean {
  if (!pastDueSince) return false;
  const since = new Date(pastDueSince).getTime();
  if (Number.isNaN(since)) return true;
  const graceMs = SUBSCRIPTION_GRACE_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - since > graceMs;
}

export function resolveEffectivePlanId(
  profile: { plan: PlanId; email?: string | null },
  subscription: SubscriptionEntitlement | null
): PlanId {
  if (isDemoEmail(profile.email)) {
    return profile.plan;
  }

  if (!subscription) {
    return isPaidPlan(profile.plan) ? "free" : profile.plan;
  }

  const status = subscription.status ?? "inactive";
  const plan = subscription.plan ?? profile.plan;

  if (status === "active" || status === "trialing") {
    return plan;
  }

  if (status === "past_due" && !gracePeriodExpired(subscription.past_due_since)) {
    return plan;
  }

  return "free";
}

export function resolveEffectivePlanContext(
  profile: { plan: PlanId; email?: string | null },
  subscription: SubscriptionEntitlement | null
): PlanContext {
  return {
    plan: resolveEffectivePlanId(profile, subscription),
    email: profile.email,
  };
}

export function resolveEffectivePlanConfig(
  profile: { plan: PlanId; email?: string | null },
  subscription: SubscriptionEntitlement | null
) {
  return getPlan(resolveEffectivePlanId(profile, subscription));
}

export function subscriptionAllowsWidgetChat(
  profile: { plan: PlanId; email?: string | null },
  subscription: SubscriptionEntitlement | null
): boolean {
  if (isDemoEmail(profile.email)) return true;
  const effective = resolveEffectivePlanId(profile, subscription);
  if (effective === "free" && isPaidPlan(profile.plan)) {
    return false;
  }
  return true;
}
