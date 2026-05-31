"use client";

import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_BILLING_INTERVAL,
  YEARLY_SAVINGS_LABEL,
  type BillingInterval,
} from "@/lib/billing-interval";
import { cn } from "@/lib/utils";

interface BillingIntervalToggleProps {
  value?: BillingInterval;
  onChange: (interval: BillingInterval) => void;
  className?: string;
  id?: string;
}

export function BillingIntervalToggle({
  value = DEFAULT_BILLING_INTERVAL,
  onChange,
  className,
  id = "billing-interval",
}: BillingIntervalToggleProps) {
  const yearly = value === "yearly";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-3",
        className
      )}
    >
      <label
        htmlFor={id}
        className={cn(
          "cursor-pointer text-sm font-medium transition-colors",
          !yearly ? "text-foreground" : "text-muted-foreground"
        )}
      >
        Monthly
      </label>
      <Switch
        id={id}
        checked={yearly}
        onCheckedChange={(checked) => onChange(checked ? "yearly" : "monthly")}
        aria-label="Toggle yearly billing"
      />
      <span
        className={cn(
          "text-sm font-medium transition-colors",
          yearly ? "text-foreground" : "text-muted-foreground"
        )}
      >
        Yearly
      </span>
      <span className="rounded-full bg-gradient-to-r from-q-cyan/15 to-q-purple/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-q-purple">
        {YEARLY_SAVINGS_LABEL}
      </span>
    </div>
  );
}
