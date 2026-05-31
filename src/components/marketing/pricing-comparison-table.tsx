"use client";

import { Check, Minus } from "lucide-react";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { PLAN_COMPARISON, type ComparisonCell } from "@/lib/plan-comparison";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/marketing/ui/motion-reveal";

function ComparisonCellContent({
  value,
  subscript,
}: {
  value: ComparisonCell;
  subscript?: string;
}) {
  if (typeof value === "string") {
    return (
      <div className="mx-auto max-w-[120px]">
        <span className="text-sm font-medium text-foreground">{value}</span>
        {subscript && (
          <span className="mt-0.5 block text-[11px] leading-snug text-q-muted">{subscript}</span>
        )}
      </div>
    );
  }
  if (value) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-q-purple/10">
        <Check className="h-3.5 w-3.5 text-q-purple" aria-hidden />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center text-q-muted/50">
      <Minus className="h-3.5 w-3.5" aria-hidden />
      <span className="sr-only">Not included</span>
    </span>
  );
}

export function PricingComparisonTable() {
  const categories = [...new Set(PLAN_COMPARISON.map((row) => row.category))];

  return (
    <section id="compare" className="scroll-mt-24 border-b border-border section-py">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal>
          <h2 className="section-heading">
            Compare plans{" "}
            <span className="gradient-text">side by side.</span>
          </h2>
          <p className="body-lg mt-3 max-w-2xl">
            Every feature across Free, Starter, Pro, Creator, and Agency—so you can pick
            the right fit before you sign up.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="mt-10">
          <div className="overflow-x-auto rounded-2xl border border-q-purple/10 bg-card shadow-sm">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 min-w-[200px] bg-card px-4 py-4 text-left text-sm font-semibold text-q-muted"
                  >
                    Feature
                  </th>
                  {PLAN_ORDER.map((planId) => {
                    const plan = PLANS[planId];
                    const featured = planId === "pro";
                    return (
                      <th
                        key={planId}
                        scope="col"
                        className={cn(
                          "min-w-[108px] px-3 py-4 text-center",
                          featured && "bg-q-purple/[0.04]"
                        )}
                      >
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-q-purple">
                          {plan.audience}
                        </span>
                        <span className="mt-0.5 block font-display text-sm font-semibold">
                          {plan.name}
                        </span>
                        <span className="mt-1 block text-xs text-q-muted">
                          {plan.price === 0 ? "Free" : `$${plan.price}/mo`}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => {
                  const rows = PLAN_COMPARISON.filter((row) => row.category === category);
                  return rows.map((row, rowIndex) => (
                    <tr
                      key={row.label}
                      className="border-b border-border/70 last:border-b-0"
                    >
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-card px-4 py-3 text-left align-middle"
                      >
                        {rowIndex === 0 && (
                          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-q-purple/80">
                            {category}
                          </span>
                        )}
                        <span className="text-sm font-medium text-foreground">{row.label}</span>
                        {row.hint && (
                          <span className="mt-0.5 block text-xs leading-snug text-q-muted">
                            {row.hint}
                          </span>
                        )}
                      </th>
                      {PLAN_ORDER.map((planId) => {
                        const featured = planId === "pro";
                        return (
                          <td
                            key={planId}
                            className={cn(
                              "px-3 py-3 text-center align-middle",
                              featured && "bg-q-purple/[0.04]"
                            )}
                          >
                            <ComparisonCellContent
                              value={row.values[planId]}
                              subscript={row.valueSubscripts?.[planId]}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
