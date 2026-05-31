import Link from "next/link";
import { Check } from "lucide-react";
import { getProfile } from "@/lib/supabase/server";
import { getMonthlyMessageUsage } from "@/services/usage";
import { isDemoEmail } from "@/lib/demo-account";
import { PLANS, PLAN_ORDER, planContextFromProfile, resolvePlan } from "@/lib/plans";
import { formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ upgrade?: string }>;
}) {
  const profile = await getProfile();
  if (!profile) return null;

  const params = await searchParams;
  const currentPlan = resolvePlan(planContextFromProfile(profile));
  const isDemo = isDemoEmail(profile.email);
  const messagesUsed = await getMonthlyMessageUsage(profile.id);
  const unlimitedMessages = !Number.isFinite(currentPlan.messagesPerMonth);
  const usagePercent = unlimitedMessages
    ? 0
    : Math.min(100, (messagesUsed / currentPlan.messagesPerMonth) * 100);

  return (
    <div className="space-y-8">
      {isDemo && (
        <div className="rounded-lg border border-dashed bg-muted/30 p-4 text-sm text-muted-foreground">
          Demo account — full platform access with no usage limits for local
          testing.
        </div>
      )}

      {params.upgrade && !isDemo && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
          Upgrade your plan to unlock{" "}
          <span className="font-medium">{params.upgrade}</span> features.
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Current plan</CardTitle>
              <CardDescription>
                You&apos;re on the {currentPlan.name} plan
              </CardDescription>
            </div>
            <Badge>{currentPlan.priceLabel}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Messages this month</span>
              <span>
                {formatNumber(messagesUsed)} /{" "}
                {unlimitedMessages
                  ? "Unlimited"
                  : formatNumber(currentPlan.messagesPerMonth)}
              </span>
            </div>
            {!unlimitedMessages && <Progress value={usagePercent} />}
          </div>
        </CardContent>
      </Card>

      <div>
        <h3 className="mb-4 text-lg font-semibold">Available plans</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {PLAN_ORDER.map((planId) => {
            const plan = PLANS[planId];
            const isCurrent = planId === profile.plan;

            return (
              <Card
                key={planId}
                className={cn(
                  "flex flex-col",
                  isCurrent && "border-primary ring-1 ring-primary"
                )}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    {isCurrent && <Badge variant="secondary">Current</Badge>}
                  </div>
                  <CardDescription className="space-y-1">
                    <span className="block text-xs font-medium uppercase tracking-wide text-primary">
                      {plan.audience}
                    </span>
                    <span className="block text-sm font-normal text-muted-foreground">
                      {plan.summary}
                    </span>
                    <span className="block text-2xl font-bold text-foreground">
                      {plan.priceLabel}
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  {isCurrent ? (
                    <Button variant="outline" className="w-full" disabled>
                      Current plan
                    </Button>
                  ) : (
                    <Button className="w-full" disabled>
                      Upgrade (coming soon)
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Questions about billing?{" "}
        <Link href="mailto:support@Quimbly.app" className="text-primary hover:underline">
          Contact support
        </Link>
      </p>
    </div>
  );
}
