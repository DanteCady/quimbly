"use client";

import { useState } from "react";
import { PricingComparisonTable } from "@/components/marketing/pricing-comparison-table";
import { PricingSection } from "@/components/marketing/pricing-section";
import {
  DEFAULT_BILLING_INTERVAL,
  type BillingInterval,
} from "@/lib/billing-interval";

export function PricingPageContent() {
  const [interval, setInterval] = useState<BillingInterval>(DEFAULT_BILLING_INTERVAL);

  return (
    <>
      <PricingSection
        showHeading={false}
        compareHref={null}
        interval={interval}
        onIntervalChange={setInterval}
      />
      <PricingComparisonTable
        interval={interval}
        onIntervalChange={setInterval}
        showIntervalToggle={false}
      />
    </>
  );
}
