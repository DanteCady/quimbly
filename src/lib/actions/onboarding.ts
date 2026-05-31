"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  nextStep,
  type OnboardingState,
  type OnboardingStepId,
} from "@/lib/onboarding/config";
import { hasActivePaidAccess } from "@/lib/onboarding/access";
import { isPaidPlan, type PaidPlanId } from "@/lib/plans";
import { createClient, getProfile } from "@/lib/supabase/server";
import { createCheckoutSession } from "@/services/stripe";
import { getAppUrl } from "@/lib/utils";
import {
  DEFAULT_BILLING_INTERVAL,
  type BillingInterval,
} from "@/lib/billing-interval";
import type { ChatbotGoal } from "@/types/database";

async function requireOnboardingProfile() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.onboarding_completed) redirect("/dashboard");
  return profile;
}

async function updateOnboardingState(
  profileId: string,
  patch: Partial<OnboardingState> & { step: OnboardingStepId }
) {
  const supabase = await createClient();
  const { data: current } = await supabase
    .from("profiles")
    .select("onboarding_state")
    .eq("id", profileId)
    .single();

  const previous =
    (current?.onboarding_state as OnboardingState | null | undefined) ?? {};

  await supabase
    .from("profiles")
    .update({
      onboarding_state: { ...previous, ...patch },
      updated_at: new Date().toISOString(),
    })
    .eq("id", profileId);

  revalidatePath("/onboarding");
}

export async function saveOnboardingCompany(data: {
  full_name: string;
  company_name: string;
}) {
  const profile = await requireOnboardingProfile();
  const supabase = await createClient();

  await supabase
    .from("profiles")
    .update({
      full_name: data.full_name.trim(),
      company_name: data.company_name.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  await updateOnboardingState(profile.id, { step: nextStep("company") ?? "goal" });
}

export async function saveOnboardingGoal(goal: ChatbotGoal) {
  const profile = await requireOnboardingProfile();
  await updateOnboardingState(profile.id, {
    goal,
    step: nextStep("goal") ?? "website",
  });
}

export async function saveOnboardingWebsite(website_url: string) {
  const profile = await requireOnboardingProfile();
  const normalized = website_url.trim();
  await updateOnboardingState(profile.id, {
    website_url: normalized,
    step: nextStep("website") ?? "preview",
  });
}

export async function advanceFromPreview() {
  const profile = await requireOnboardingProfile();
  await updateOnboardingState(profile.id, {
    step: nextStep("preview") ?? "plan",
  });
}

export async function saveSelectedPlan(planId: PaidPlanId | "free") {
  const profile = await requireOnboardingProfile();
  await updateOnboardingState(profile.id, {
    selected_plan: planId,
    step: "plan",
  });
}

export async function startOnboardingCheckout(
  planId: PaidPlanId,
  interval: BillingInterval = DEFAULT_BILLING_INTERVAL
) {
  const profile = await requireOnboardingProfile();
  const supabase = await createClient();

  await updateOnboardingState(profile.id, {
    selected_plan: planId,
    billing_interval: interval,
    step: "plan",
  });

  const { data: row } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", profile.id)
    .single();

  const appUrl = getAppUrl();
  const session = await createCheckoutSession(
    profile.id,
    profile.email,
    planId,
    row?.stripe_customer_id,
    {
      successUrl: `${appUrl}/onboarding?checkout=success`,
      cancelUrl: `${appUrl}/onboarding?checkout=canceled`,
    },
    interval
  );

  if (session.customerId && !row?.stripe_customer_id) {
    await supabase
      .from("profiles")
      .update({ stripe_customer_id: session.customerId })
      .eq("id", profile.id);
  }

  if (!session.url) {
    throw new Error("Could not start checkout. Please try again.");
  }

  return { url: session.url };
}

export async function completeFreeOnboarding() {
  const profile = await requireOnboardingProfile();
  const supabase = await createClient();

  const previous =
    (profile.onboarding_state as OnboardingState | null | undefined) ?? {};

  await supabase
    .from("profiles")
    .update({
      plan: "free",
      onboarding_state: {
        ...previous,
        selected_plan: "free",
        step: "welcome",
      },
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  await supabase
    .from("subscriptions")
    .update({ plan: "free", status: "active" })
    .eq("user_id", profile.id);

  revalidatePath("/onboarding");
}

export async function syncWelcomeAfterCheckout() {
  const profile = await requireOnboardingProfile();
  const supabase = await createClient();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan, status, stripe_subscription_id")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!hasActivePaidAccess(profile, subscription)) {
    return { ready: false as const };
  }

  await supabase
    .from("profiles")
    .update({
      onboarding_state: {
        ...(profile.onboarding_state as OnboardingState),
        step: "welcome",
        selected_plan: subscription?.plan ?? profile.plan,
      },
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  revalidatePath("/onboarding");
  return { ready: true as const };
}

export async function finishOnboarding() {
  const profile = await requireOnboardingProfile();
  const supabase = await createClient();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan, status, stripe_subscription_id")
    .eq("user_id", profile.id)
    .maybeSingle();

  const state = profile.onboarding_state as OnboardingState;
  const selectedPlan = state.selected_plan ?? profile.plan;

  if (
    selectedPlan !== "free" &&
    isPaidPlan(selectedPlan) &&
    !hasActivePaidAccess(profile, subscription)
  ) {
    throw new Error("Complete checkout before entering the dashboard.");
  }

  await supabase
    .from("profiles")
    .update({
      onboarding_completed: true,
      onboarding_state: {
        ...state,
        step: "welcome",
      },
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id);

  redirect("/dashboard/chatbots/new");
}

export async function goBackOnboardingStep(current: OnboardingStepId) {
  const profile = await requireOnboardingProfile();
  const index = ["company", "goal", "website", "preview", "plan", "welcome"].indexOf(
    current
  );
  if (index <= 0) return;

  const previous = ["company", "goal", "website", "preview", "plan", "welcome"][
    index - 1
  ] as OnboardingStepId;

  await updateOnboardingState(profile.id, { step: previous });
}
