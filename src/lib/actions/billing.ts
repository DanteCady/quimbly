"use server";

import { getProfile, createClient } from "@/lib/supabase/server";
import { isPaidPlan, planContextFromProfile, resolvePlan, type PaidPlanId } from "@/lib/plans";
import { isDemoEmail } from "@/lib/demo-account";
import {
  addLiveChatbotLicense,
  createBillingPortalSession,
  createCheckoutSession,
  setLiveChatbotLicenseQuantity,
} from "@/services/stripe";
import { getLiveChatbotCapacityForUser, getLiveChatbotCount } from "@/services/usage";
import { getAppUrl } from "@/lib/utils";
import {
  DEFAULT_BILLING_INTERVAL,
  type BillingInterval,
} from "@/lib/billing-interval";

export async function startPlanCheckout(
  planId: PaidPlanId,
  interval: BillingInterval = DEFAULT_BILLING_INTERVAL
) {
  const profile = await getProfile();
  if (!profile) {
    throw new Error("You must be signed in to change plans.");
  }

  if (!isPaidPlan(planId)) {
    throw new Error("That plan does not require checkout.");
  }

  const supabase = await createClient();
  const appUrl = getAppUrl();

  const session = await createCheckoutSession(
    profile.id,
    profile.email,
    planId,
    profile.stripe_customer_id,
    {
      successUrl: `${appUrl}/dashboard/billing?success=true`,
      cancelUrl: `${appUrl}/dashboard/billing?canceled=true`,
    },
    interval
  );

  if (session.customerId && !profile.stripe_customer_id) {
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

export async function openBillingPortal() {
  const profile = await getProfile();
  if (!profile) {
    throw new Error("You must be signed in.");
  }

  if (!profile.stripe_customer_id) {
    throw new Error("Subscribe to a paid plan first to manage billing in Stripe.");
  }

  const url = await createBillingPortalSession(profile.stripe_customer_id);
  if (!url) {
    throw new Error("Could not open billing portal. Please try again.");
  }

  return { url };
}

export async function purchaseLiveChatbotLicense() {
  const profile = await getProfile();
  if (!profile) throw new Error("You must be signed in.");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.liveChatbotLicensing) {
    throw new Error("Live bot licenses are only available on the Agency plan.");
  }

  if (isDemoEmail(profile.email)) {
    return { licensed: 0, demo: true };
  }

  const licensed = await addLiveChatbotLicense(profile.id);
  return { licensed, demo: false };
}

export async function updateLiveChatbotLicenses(quantity: number) {
  const profile = await getProfile();
  if (!profile) throw new Error("You must be signed in.");

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.liveChatbotLicensing) {
    throw new Error("Live bot licenses are only available on the Agency plan.");
  }

  if (isDemoEmail(profile.email)) {
    return { licensed: quantity, demo: true };
  }

  const liveCount = await getLiveChatbotCount(profile.id);
  const included = plan.liveChatbotLicensing.includedLiveChatbots;
  const minLicenses = Math.max(0, liveCount - included);

  if (quantity < minLicenses) {
    throw new Error(
      `You have ${liveCount} live chatbots. Reduce live bots or keep at least ${minLicenses} license${minLicenses === 1 ? "" : "s"}.`
    );
  }

  const licensed = await setLiveChatbotLicenseQuantity(profile.id, quantity);
  return { licensed, demo: false };
}

export async function getAgencyLiveBotBillingSummary() {
  const profile = await getProfile();
  if (!profile) return null;

  const plan = resolvePlan(planContextFromProfile(profile));
  if (!plan.liveChatbotLicensing) return null;

  const capacity = await getLiveChatbotCapacityForUser(profile.id, {
    plan: profile.plan,
    email: profile.email,
  });

  return {
    ...capacity,
    estimatedAddonMonthly:
      capacity.licensed * plan.liveChatbotLicensing.licensePriceMonthly,
    baseMonthly: plan.price,
  };
}
