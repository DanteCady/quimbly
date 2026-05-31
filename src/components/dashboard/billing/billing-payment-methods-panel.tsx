"use client";

import dynamic from "next/dynamic";
import type { BillingPaymentMethodsSnapshot } from "@/lib/billing-payment-methods";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const BillingPaymentMethodsClient = dynamic(
  () =>
    import("@/components/dashboard/billing/billing-payment-methods").then(
      (mod) => mod.BillingPaymentMethods
    ),
  {
    ssr: false,
    loading: () => <BillingPaymentMethodsSkeleton />,
  }
);

function BillingPaymentMethodsSkeleton() {
  return (
    <Card className="gradient-card border-q-purple/15">
      <CardHeader className="pb-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-2 h-4 w-full max-w-md" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-20 w-full rounded-lg" />
      </CardContent>
    </Card>
  );
}

interface BillingPaymentMethodsPanelProps {
  snapshot: BillingPaymentMethodsSnapshot | null;
  isDemo: boolean;
  canManage: boolean;
}

export function BillingPaymentMethodsPanel(props: BillingPaymentMethodsPanelProps) {
  return <BillingPaymentMethodsClient {...props} />;
}
