"use client";

import { faqs } from "@/lib/marketing-copy";
import { Reveal } from "@/components/marketing/ui/motion-reveal";

export function FaqSection() {
  return (
    <section id="faq" className="border-b border-border bg-background section-py">
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <Reveal>
          <p className="section-eyebrow">FAQ</p>
          <h2 className="section-heading mt-2">
            Straight <span className="gradient-text">answers</span>
          </h2>
        </Reveal>

        <div className="section-inset divide-y divide-q-purple/10 border-y border-q-purple/10">
          {faqs.map((faq, i) => (
            <Reveal key={faq.q} delay={i * 0.05}>
              <details className="group py-4">
                <summary className="cursor-pointer list-none font-medium text-q-ink marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {faq.q}
                    <span className="text-xl font-normal text-q-purple transition-transform group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="pb-2 pt-3 text-sm leading-relaxed text-q-muted">{faq.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
