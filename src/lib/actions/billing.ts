"use server";

import { revalidatePath } from "next/cache";
import { getProfile, createClient } from "@/lib/supabase/server";
import {
  isPaidPlan,
  isPlanDowngrade,
  planContextFromProfile,
  resolvePlan,
  type PaidPlanId,
} from "@/lib/plans";
import { isDemoEmail } from "@/lib/demo-account";
import {
  addLiveChatbotLicense,
  createBillingPortalSession,
  createCheckoutSession,
  setLiveChatbotLicenseQuantity,
} from "@/services/stripe";
import {
  changeSubscriptionPlanWithProration,
  getSubscriptionBillingInterval,
} from "@/services/stripe-plan-change";
import {
  cancelOtherCustomerSubscriptions,
  listActiveCustomerSubscriptions,
  pickPrimarySubscription,
  subscriptionHasMismatchedBillingPeriod,
} from "@/services/stripe-subscriptions";
import { resolvePlanIdForSubscription } from "@/lib/stripe-subscription-sync";
import {
  createPaymentMethodSetupIntent,
  ensureStripeCustomer,
  getBillingPaymentMethods,
  removePaymentMethod,
  setBackupPaymentMethod,
  setDefaultPaymentMethod,
} from "@/services/stripe-payment-methods";
import type { BillingPaymentMethodsSnapshot } from "@/lib/billing-payment-methods";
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

  const { data: activeSub } = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id, status")
    .eq("user_id", profile.id)
    .eq("status", "active")
    .not("stripe_subscription_id", "is", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const customerId = profile.stripe_customer_id?.trim() || null;

  if (customerId && isPaidPlan(planId)) {
    const activeStripeSubs = await listActiveCustomerSubscriptions(customerId);
    const primarySub = pickPrimarySubscription(
      activeStripeSubs,
      activeSub?.stripe_subscription_id
    );

    if (primarySub) {
      const currentPlan = resolvePlanIdForSubscription(primarySub);

      if (isPlanDowngrade(currentPlan, planId)) {
        const url = await createBillingPortalSession(customerId);
        if (!url) throw new Error("Could not open billing portal. Please try again.");
        return { url };
      }

      const currentInterval = await getSubscriptionBillingInterval(primarySub.id);

      if (currentPlan === planId && currentInterval === interval) {
        const removed = await cancelOtherCustomerSubscriptions(customerId, primarySub.id);

        if (subscriptionHasMismatchedBillingPeriod(primarySub)) {
          await changeSubscriptionPlanWithProration(
            profile.id,
            primarySub.id,
            planId,
            interval
          );
          revalidatePath("/dashboard/billing");
          return { url: `${appUrl}/dashboard/billing?success=true&prorated=true` };
        }

        if (removed.length > 0) {
          revalidatePath("/dashboard/billing");
          return { url: `${appUrl}/dashboard/billing?success=true&consolidated=true` };
        }
        throw new Error("You are already on this plan and billing interval.");
      }

      await changeSubscriptionPlanWithProration(
        profile.id,
        primarySub.id,
        planId,
        interval
      );
      revalidatePath("/dashboard/billing");
      return { url: `${appUrl}/dashboard/billing?success=true&prorated=true` };
    }
  }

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

export async function consolidateBillingSubscriptions() {
  const profile = await getProfile();
  if (!profile) {
    throw new Error("You must be signed in.");
  }

  if (!profile.stripe_customer_id) {
    throw new Error("No Stripe customer found for this account.");
  }

  const supabase = await createClient();
  const { data: activeSub } = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id")
    .eq("user_id", profile.id)
    .eq("status", "active")
    .not("stripe_subscription_id", "is", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const activeStripeSubs = await listActiveCustomerSubscriptions(profile.stripe_customer_id);
  const primarySub = pickPrimarySubscription(
    activeStripeSubs,
    activeSub?.stripe_subscription_id
  );

  if (!primarySub || activeStripeSubs.length <= 1) {
    return { removed: 0 };
  }

  const removed = await cancelOtherCustomerSubscriptions(
    profile.stripe_customer_id,
    primarySub.id
  );

  const { syncSubscriptionFromStripe } = await import("@/services/stripe");
  await syncSubscriptionFromStripe(primarySub);

  revalidatePath("/dashboard/billing");
  return { removed: removed.length };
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

async function requireBillingProfile() {
  const profile = await getProfile();
  if (!profile) throw new Error("You must be signed in.");
  if (isDemoEmail(profile.email)) {
    throw new Error("Demo account — payment methods are not stored in Stripe.");
  }
  return profile;
}

async function requireStripeCustomerId() {
  const profile = await requireBillingProfile();
  const supabase = await createClient();

  let customerId = profile.stripe_customer_id;
  if (!customerId) {
    customerId = await ensureStripeCustomer(
      profile.id,
      profile.email,
      profile.stripe_customer_id
    );
    await supabase
      .from("profiles")
      .update({ stripe_customer_id: customerId })
      .eq("id", profile.id);
  }

  return { profile, customerId };
}

export async function getBillingPaymentMethodsSnapshot(): Promise<BillingPaymentMethodsSnapshot | null> {
  const profile = await getProfile();
  if (!profile || isDemoEmail(profile.email) || !profile.stripe_customer_id) {
    return null;
  }

  return getBillingPaymentMethods(profile.stripe_customer_id);
}

export async function beginAddPaymentMethod() {
  const { customerId } = await requireStripeCustomerId();
  return createPaymentMethodSetupIntent(customerId);
}

export async function finalizeAddedPaymentMethod() {
  const { customerId } = await requireStripeCustomerId();
  const snapshot = await getBillingPaymentMethods(customerId);

  if (!snapshot.defaultPaymentMethodId && snapshot.methods.length > 0) {
    await setDefaultPaymentMethod(customerId, snapshot.methods[0]!.id);
  }

  return getBillingPaymentMethods(customerId);
}

export async function setBillingDefaultPaymentMethod(paymentMethodId: string) {
  const { customerId } = await requireStripeCustomerId();
  await setDefaultPaymentMethod(customerId, paymentMethodId);
}

export async function setBillingBackupPaymentMethod(paymentMethodId: string) {
  const { customerId } = await requireStripeCustomerId();
  await setBackupPaymentMethod(customerId, paymentMethodId);
}

export async function removeBillingPaymentMethod(paymentMethodId: string) {
  const { customerId } = await requireStripeCustomerId();
  await removePaymentMethod(customerId, paymentMethodId);
}
