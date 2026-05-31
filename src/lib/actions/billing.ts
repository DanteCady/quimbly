"use server";

import { getProfile, createClient } from "@/lib/supabase/server";
import { isPaidPlan, type PaidPlanId } from "@/lib/plans";
import { createCheckoutSession, createBillingPortalSession } from "@/services/stripe";
import { getAppUrl } from "@/lib/utils";
import type { PlanId } from "@/types/database";

export async function startPlanCheckout(planId: PaidPlanId) {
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
    }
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
