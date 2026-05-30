"use client";

import { Check, Minus } from "lucide-react";
import { fitCopy } from "@/lib/marketing-copy";
import { Reveal, Stagger, StaggerItem } from "@/components/marketing/ui/motion-reveal";

export function FitSection() {
  return (
    <section id="fit" className="section-muted border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="section-eyebrow">The right tool</p>
          <h2 className="section-heading mt-2 max-w-3xl">
            {fitCopy.headline}{" "}
            <span className="gradient-text">{fitCopy.headlineAccent}</span>
          </h2>
          <p className="section-intro">{fitCopy.subhead}</p>
        </Reveal>

        <Stagger className="section-inset grid gap-5 lg:grid-cols-2">
          <StaggerItem>
            <article className="gradient-border h-full p-6 md:p-7">
              <p className="text-sm font-semibold text-q-purple">{fitCopy.forYou.label}</p>
              <ul className="mt-5 space-y-4">
                {fitCopy.forYou.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-q-ink md:text-base">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                      <Check className="h-3 w-3" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </StaggerItem>

          <StaggerItem>
            <article className="h-full rounded-2xl border border-q-purple/10 bg-card/50 p-6 md:p-7">
              <p className="text-sm font-semibold text-q-muted">{fitCopy.notForYou.label}</p>
              <ul className="mt-5 space-y-4">
                {fitCopy.notForYou.items.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-q-muted md:text-base">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-q-surface-2 text-q-muted">
                      <Minus className="h-3 w-3" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs leading-relaxed text-q-muted md:text-sm">
                {fitCopy.notForYou.note}
              </p>
            </article>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}
