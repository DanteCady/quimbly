"use client";

import { logoBrands, logoMarqueeCopy } from "@/lib/marketing-copy";
import { Reveal } from "@/components/marketing/ui/motion-reveal";

export function LogoMarquee() {
  const track = [...logoBrands, ...logoBrands];

  return (
    <section className="border-b border-q-purple/10 bg-gradient-to-r from-q-cyan/5 via-background to-q-purple/5 py-5">
      <Reveal>
        <p className="mb-3 text-center section-eyebrow">
          {logoMarqueeCopy.label}
        </p>
      </Reveal>
      <div className="marquee-mask overflow-hidden">
        <ul className="marquee-track flex w-max items-center gap-12 px-8 md:gap-16">
          {track.map((name, i) => (
            <li
              key={`${name}-${i}`}
              className="flex shrink-0 items-center gap-2.5"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-q-cyan/20 to-q-purple/20 text-xs font-bold text-q-purple"
                aria-hidden
              >
                {name.charAt(0)}
              </span>
              <span className="font-display text-base font-semibold tracking-tight text-q-muted/60 transition hover:text-q-purple/70 md:text-lg">
                {name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
