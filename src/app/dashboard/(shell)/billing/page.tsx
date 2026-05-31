import Link from "next/link";
import { Lock } from "lucide-react";
import { createClient, getProfile } from "@/lib/supabase/server";
import { getMonthlyMessageUsage, getLiveChatbotCount } from "@/services/usage";
import { getAgencyLiveBotBillingSummary, getBillingPaymentMethodsSnapshot } from "@/lib/actions/billing";
import { isDemoEmail } from "@/lib/demo-account";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { BillingOverview } from "@/components/dashboard/billing/billing-overview";
import { BillingPaymentMethodsPanel } from "@/components/dashboard/billing/billing-payment-methods-panel";
import { BillingPlansSection } from "@/components/dashboard/billing/billing-plans-section";
import { PricingComparisonTable } from "@/components/marketing/pricing-comparison-table";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ upgrade?: string; success?: string; canceled?: string; prorated?: string }>;
}) {
  const profile = await getProfile();
  if (!profile) return null;

  const params = await searchParams;
  const supabase = await createClient();
  const currentPlan = resolvePlan(planContextFromProfile(profile));
  const isDemo = isDemoEmail(profile.email);

  const [messagesUsed, liveChatbotsUsed, agencyLiveBotSummary, paymentMethods, subscriptionRes] =
    await Promise.all([
      getMonthlyMessageUsage(profile.id),
      getLiveChatbotCount(profile.id),
      getAgencyLiveBotBillingSummary(),
      getBillingPaymentMethodsSnapshot(),
      supabase
        .from("subscriptions")
        .select("status, current_period_end, cancel_at_period_end")
        .eq("user_id", profile.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const subscription = subscriptionRes.data;

  return (
    <div className="mx-auto max-w-6xl space-y-10 pb-8">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          Billing & plans
        </h1>
        <p className="mt-1 text-sm text-muted-foreground md:text-base">
          Manage your subscription, track usage, and upgrade when you&apos;re ready.
        </p>
      </div>

      {params.success === "true" && (
        <div
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          {params.prorated === "true" ? (
            <>
              Plan updated — your card was charged the prorated difference. Refresh if
              usage limits don&apos;t update immediately.
            </>
          ) : (
            <>
              Payment successful — your plan will update shortly. Refresh if you don&apos;t see
              changes in a minute.
            </>
          )}
        </div>
      )}

      {params.canceled === "true" && (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Checkout canceled — no changes were made to your subscription.
        </div>
      )}

      {params.upgrade && !isDemo && (
        <div className="rounded-xl border border-q-purple/25 bg-q-purple/5 px-4 py-3 text-sm">
          Upgrade your plan to unlock{" "}
          <span className="font-medium text-foreground">{params.upgrade}</span> features.
        </div>
      )}

      <BillingOverview
        plan={currentPlan}
        isDemo={isDemo}
        hasStripeCustomer={Boolean(profile.stripe_customer_id)}
        messagesUsed={messagesUsed}
        chatbotsUsed={liveChatbotsUsed}
        agencyLiveBotSummary={agencyLiveBotSummary}
        subscriptionStatus={subscription?.status ?? null}
        renewsAt={subscription?.current_period_end ?? null}
        cancelAtPeriodEnd={subscription?.cancel_at_period_end ?? false}
      />

      <BillingPaymentMethodsPanel
        snapshot={paymentMethods}
        isDemo={isDemo}
        canManage={!isDemo}
      />

      <BillingPlansSection
        currentPlanId={profile.plan}
        isDemo={isDemo}
        hasStripeCustomer={Boolean(profile.stripe_customer_id)}
      />

      <PricingComparisonTable embedded currentPlanId={profile.plan} />

      <div className="rounded-xl border border-dashed bg-muted/20 p-5 text-center">
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Lock className="h-3.5 w-3.5" aria-hidden />
          Secure payments and invoicing powered by Stripe
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Questions about billing?{" "}
          <Link
            href="mailto:support@quimbly.app"
            className="font-medium text-q-purple underline-offset-4 hover:underline"
          >
            Contact support
          </Link>
        </p>
      </div>
    </div>
  );
}
