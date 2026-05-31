import Link from "next/link";
import { Bot, CalendarClock, MessageSquare, Sparkles } from "lucide-react";
import { ManageBillingButton } from "@/components/dashboard/billing/billing-plan-actions";
import { AgencyLiveBotLicensing } from "@/components/dashboard/billing/agency-live-bot-licensing";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDate, formatNumber } from "@/lib/utils";
import type { PlanConfig } from "@/lib/plans";
import type { PlanPriceDisplay } from "@/lib/plan-pricing";
import type { BillingInterval } from "@/lib/billing-interval";
import type { LiveChatbotCapacity } from "@/lib/live-chatbot-licensing";
import { cn } from "@/lib/utils";

interface BillingOverviewProps {
  plan: PlanConfig;
  planPriceDisplay: PlanPriceDisplay;
  billingInterval: BillingInterval;
  isDemo: boolean;
  hasStripeCustomer: boolean;
  messagesUsed: number;
  chatbotsUsed: number;
  agencyLiveBotSummary: (LiveChatbotCapacity & {
    estimatedAddonMonthly: number;
    baseMonthly: number;
  }) | null;
  subscriptionStatus: string | null;
  renewsAt: string | null;
  cancelAtPeriodEnd: boolean;
}

function UsageMeter({
  label,
  used,
  limit,
  icon: Icon,
}: {
  label: string;
  used: number;
  limit: number;
  icon: typeof MessageSquare;
}) {
  const unlimited = !Number.isFinite(limit);
  const percent = unlimited ? 0 : Math.min(100, (used / limit) * 100);
  const nearLimit = !unlimited && percent >= 85;

  return (
    <Card className="gradient-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <div className="rounded-md bg-primary/10 p-2">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {formatNumber(used)}
          <span className="text-base font-normal text-muted-foreground">
            {" "}
            / {unlimited ? "Unlimited" : formatNumber(limit)}
          </span>
        </div>
        {!unlimited && (
          <>
            <Progress
              value={percent}
              className={cn("mt-3 h-2", nearLimit && "[&>div]:bg-amber-500")}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {nearLimit ? "Approaching limit — consider upgrading." : `${Math.round(percent)}% used this period`}
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export function BillingOverview({
  plan,
  planPriceDisplay,
  billingInterval,
  isDemo,
  hasStripeCustomer,
  messagesUsed,
  chatbotsUsed,
  agencyLiveBotSummary,
  subscriptionStatus,
  renewsAt,
  cancelAtPeriodEnd,
}: BillingOverviewProps) {
  const statusLabel =
    subscriptionStatus === "active"
      ? cancelAtPeriodEnd
        ? "Canceling"
        : "Active"
      : subscriptionStatus ?? (plan.id === "free" ? "Free" : "Inactive");

  const hasLiveBotLicensing = Boolean(plan.liveChatbotLicensing);
  const chatbotMeterLabel = hasLiveBotLicensing ? "Live chatbots" : "Chatbots";
  const chatbotMeterLimit = hasLiveBotLicensing
    ? agencyLiveBotSummary?.capacity ?? plan.chatbots
    : plan.chatbots;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-q-purple/15 bg-gradient-to-br from-q-cyan/5 via-card to-q-purple/5 p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-q-purple">
              Current subscription
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
                {plan.name}
              </h2>
              <Badge
                variant={statusLabel === "Active" ? "default" : "secondary"}
                className={statusLabel === "Active" ? "bg-emerald-600 hover:bg-emerald-600" : ""}
              >
                {statusLabel}
              </Badge>
            </div>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">{plan.summary}</p>
            <p className="mt-4 font-display text-3xl font-semibold">
              {planPriceDisplay.isFree ? (
                plan.priceLabel
              ) : (
                <>
                  {planPriceDisplay.primary}
                  <span className="text-base font-normal text-muted-foreground">
                    {planPriceDisplay.primarySuffix}
                  </span>
                </>
              )}
            </p>
            {!planPriceDisplay.isFree && planPriceDisplay.secondary && (
              <p className="mt-1 text-sm text-muted-foreground">
                {planPriceDisplay.secondary}
              </p>
            )}
            {!isDemo && plan.price > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Billed {billingInterval === "yearly" ? "annually" : "monthly"}
              </p>
            )}
            {renewsAt && !isDemo && (
              <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarClock className="h-4 w-4 shrink-0" />
                {cancelAtPeriodEnd ? "Access until" : "Renews"}{" "}
                {formatDate(renewsAt)}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <ManageBillingButton
              hasStripeCustomer={hasStripeCustomer}
              isDemo={isDemo}
            />
            {!isDemo && plan.id === "free" && (
              <Link
                href="#plans"
                className="btn-brand inline-flex h-11 items-center justify-center rounded-full px-6 text-sm font-semibold"
              >
                Upgrade plan
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <UsageMeter
          label="Messages this month"
          used={messagesUsed}
          limit={plan.messagesPerMonth}
          icon={MessageSquare}
        />
        <UsageMeter
          label={chatbotMeterLabel}
          used={chatbotsUsed}
          limit={chatbotMeterLimit}
          icon={Bot}
        />
      </div>

      {agencyLiveBotSummary && plan.liveChatbotLicensing ? (
        <AgencyLiveBotLicensing
          capacity={agencyLiveBotSummary}
          licensePrice={plan.liveChatbotLicensing.licensePriceMonthly}
          baseMonthly={agencyLiveBotSummary.baseMonthly}
          isDemo={isDemo}
        />
      ) : null}

      {isDemo && (
        <div className="flex items-start gap-3 rounded-xl border border-dashed border-q-purple/25 bg-muted/30 p-4 text-sm text-muted-foreground">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-q-purple" />
          Demo account — full platform access with no usage limits for local testing.
        </div>
      )}
    </div>
  );
}
