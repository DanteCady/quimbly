"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { Reveal, Stagger, StaggerItem } from "@/components/marketing/ui/motion-reveal";

export function PricingSection({ showHeading = true }: { showHeading?: boolean }) {
  return (
    <section id="pricing" className="section-brand border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        {showHeading && (
          <Reveal>
            <h2 className="section-heading">
              Plans that <span className="gradient-text">scale with you</span>
            </h2>
            <p className="body-lg mt-3 max-w-xl">
              Start with one bot. Add templates, licensing, and client workspaces when you&apos;re
              ready.
            </p>
          </Reveal>
        )}

        <Stagger className={cn("grid gap-3 lg:grid-cols-4", showHeading && "section-inset")}>
          {PLAN_ORDER.map((planId) => {
            const plan = PLANS[planId];
            const featured = planId === "pro";
            return (
              <StaggerItem key={planId}>
                <div
                  className={cn(
                    "flex h-full flex-col rounded-2xl border bg-card p-5 transition hover:shadow-lg",
                    featured
                      ? "gradient-border border-transparent shadow-xl shadow-q-purple/15"
                      : "border-q-purple/10 hover:shadow-q-purple/5"
                  )}
                >
                  {featured && (
                    <span className="mb-3 w-fit rounded-full bg-gradient-to-r from-q-cyan to-q-purple px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                      Popular
                    </span>
                  )}
                  <h3 className="font-display font-semibold">{plan.name}</h3>
                  <p className="mt-3 font-display text-4xl font-semibold tracking-tight">
                    ${plan.price}
                    <span className="text-base font-normal text-q-muted">/mo</span>
                  </p>
                  <ul className="mt-4 flex-1 space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex gap-2 text-sm text-q-muted">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-q-purple" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/signup?plan=${planId}`}
                    className={cn(
                      "mt-6 flex h-11 items-center justify-center rounded-full text-sm font-medium",
                      featured ? "btn-brand" : "btn-outline"
                    )}
                  >
                    Get {plan.name}
                  </Link>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
