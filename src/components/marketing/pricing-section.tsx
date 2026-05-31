"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { PLAN_HIGHLIGHTS } from "@/lib/plan-comparison";
import { cn } from "@/lib/utils";
import { Reveal, Stagger, StaggerItem } from "@/components/marketing/ui/motion-reveal";

export function PricingSection({
  showHeading = true,
  compareHref = "/pricing#compare",
}: {
  showHeading?: boolean;
  /** Link to full comparison; pass null to hide the "View more" control. */
  compareHref?: string | null;
}) {
  return (
    <section id="pricing" className="section-brand border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        {showHeading && (
          <Reveal>
            <h2 className="section-heading">
              One chatbot for your business.{" "}
              <span className="gradient-text">Upgrade when you grow.</span>
            </h2>
            <p className="body-lg mt-3 max-w-2xl">
              Free, Starter, and Pro all include one chatbot for your website. Move up for
              more messages, lead capture, and insights—or choose Creator and Agency when
              you&apos;re building for clients.
            </p>
          </Reveal>
        )}

        <Stagger className={cn("grid gap-3 md:grid-cols-2 xl:grid-cols-5", showHeading && "section-inset")}>
          {PLAN_ORDER.map((planId) => {
            const plan = PLANS[planId];
            const featured = planId === "pro";
            const isFree = plan.price === 0;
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
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-q-purple">
                    {plan.audience}
                  </p>
                  <h3 className="mt-1 font-display font-semibold">{plan.name}</h3>
                  <p className="mt-1 text-sm leading-snug text-q-muted">{plan.summary}</p>
                  <p className="mt-4 font-display text-4xl font-semibold tracking-tight">
                    {isFree ? (
                      "Free"
                    ) : (
                      <>
                        ${plan.price}
                        <span className="text-base font-normal text-q-muted">/mo</span>
                      </>
                    )}
                  </p>
                  <ul className="mt-4 flex-1 space-y-2.5">
                    {PLAN_HIGHLIGHTS[planId].map((f) => (
                      <li key={f} className="flex gap-2 text-sm font-medium text-foreground/90">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-q-purple" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {compareHref && (
                    <Link
                      href={compareHref}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-q-purple transition hover:text-q-magenta"
                    >
                      View more
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  )}
                  <Link
                    href={isFree ? "/signup" : `/signup?plan=${planId}`}
                    className={cn(
                      "mt-4 flex h-11 items-center justify-center rounded-full text-sm font-medium",
                      featured || isFree ? "btn-brand" : "btn-outline"
                    )}
                  >
                    {isFree ? "Start free" : `Get ${plan.name}`}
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
