"use client";

import Link from "next/link";
import { testimonials, testimonialsSectionCopy } from "@/lib/marketing-copy";
import { Reveal, Stagger, StaggerItem } from "@/components/marketing/ui/motion-reveal";

export function TestimonialsSection() {
  return (
    <section className="section-muted border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="section-eyebrow">{testimonialsSectionCopy.eyebrow}</p>
          <h2 className="section-heading mt-2 max-w-2xl">
            {testimonialsSectionCopy.headline}{" "}
            <span className="gradient-text">{testimonialsSectionCopy.headlineAccent}</span>
          </h2>
        </Reveal>

        <Stagger className="section-inset grid gap-5 lg:grid-cols-2">
          {testimonials.map((t) => (
            <StaggerItem key={t.name}>
              <article className="gradient-border flex h-full flex-col p-6 shadow-lg shadow-q-purple/5 md:p-7">
                <blockquote className="flex-1 text-base leading-relaxed text-q-ink md:text-lg">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-q-purple/10 pt-6">
                  {t.stats.map((s) => (
                    <div key={s.label}>
                      <p className="font-display text-xl font-semibold tracking-tight gradient-text md:text-2xl">
                        {s.value}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-q-muted">{s.label}</p>
                    </div>
                  ))}
                </div>
                <footer className="mt-6 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-q-ink">{t.name}</p>
                    <p className="text-sm text-q-muted">{t.role}</p>
                  </div>
                  <Link
                    href="/demo"
                    className="text-sm font-medium text-q-purple underline-offset-4 hover:underline"
                  >
                    View case study
                  </Link>
                </footer>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
