"use client";

import { problemCopy } from "@/lib/marketing-copy";
import { DemoCtaBand } from "@/components/marketing/demo-cta-band";
import { Reveal, Stagger, StaggerItem } from "@/components/marketing/ui/motion-reveal";

const accents = [
  "from-q-cyan/15 to-transparent border-q-cyan/20",
  "from-q-purple/15 to-transparent border-q-purple/20",
  "from-q-magenta/15 to-transparent border-q-magenta/20",
];

export function ProblemSection() {
  return (
    <section className="section-brand border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="section-heading max-w-3xl">
            {problemCopy.headline.split(".")[0]}
            <span className="gradient-text">.</span>
          </h2>
          <p className="body-lg mt-3 max-w-2xl">{problemCopy.subhead}</p>
        </Reveal>

        <Stagger className="section-inset grid gap-4 md:grid-cols-3">
          {problemCopy.pillars.map((pillar, i) => (
            <StaggerItem key={pillar.title}>
              <article
                className={`h-full rounded-2xl border bg-gradient-to-br p-5 md:p-6 ${accents[i]}`}
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-q-cyan to-q-purple text-xs font-bold text-white">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-q-ink md:text-xl">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-q-muted md:text-base">{pillar.body}</p>
              </article>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.15} className="mt-10">
          <DemoCtaBand compact />
        </Reveal>
      </div>
    </section>
  );
}
