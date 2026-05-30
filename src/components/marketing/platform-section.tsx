"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { flowSteps, platformProducts, platformSectionCopy } from "@/lib/marketing-copy";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/marketing/ui/motion-reveal";

export function PlatformSection() {
  const [active, setActive] = useState<(typeof platformProducts)[number]["id"]>(
    platformProducts[0].id
  );
  const product = platformProducts.find((p) => p.id === active) ?? platformProducts[0];
  const reduce = useReducedMotion();

  return (
    <section id="platform" className="section-brand border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="section-eyebrow">Platform</p>
          <h2 className="section-heading mt-2 max-w-3xl">
            {platformSectionCopy.headline}{" "}
            <span className="gradient-text">{platformSectionCopy.headlineAccent}</span>
          </h2>
          <p className="section-intro">{platformSectionCopy.intro}</p>
        </Reveal>

        <Reveal delay={0.1}>
          <ol className="section-inset flex flex-wrap gap-5 border-b border-q-purple/10 pb-5 md:gap-8">
            {flowSteps.map((step) => (
              <li key={step.num} className="min-w-[140px]">
                <span className="font-mono text-sm font-semibold text-q-purple">{step.num}</span>
                <p className="mt-1 font-display text-lg font-semibold text-q-ink">{step.title}</p>
                <p className="mt-1 text-sm text-q-muted">{step.desc}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-q-purple">
            Products
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {platformProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(p.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-semibold transition",
                  active === p.id
                    ? "bg-gradient-to-r from-q-cyan to-q-purple text-white shadow-md shadow-q-purple/20"
                    : "text-q-muted hover:bg-q-surface hover:text-q-ink"
                )}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 rounded-2xl border border-q-purple/10 bg-card/70 p-6 backdrop-blur-sm md:grid-cols-2 md:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={product.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-sm font-medium text-q-purple">{product.tagline}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-q-ink">
                  {product.name}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-q-muted">
                  {product.description}
                </p>
                <Link
                  href="/docs/getting-started"
                  className="mt-6 inline-block text-sm font-medium text-q-purple underline-offset-4 hover:underline"
                >
                  Explore {product.name} →
                </Link>
              </motion.div>
            </AnimatePresence>
            <div className="rounded-xl border border-q-purple/10 bg-q-surface p-6">
              <div className="space-y-2">
                {["Knowledge synced", "Widget configured", "Analytics active"].map((row, i) => (
                  <motion.div
                    key={row}
                    initial={reduce ? false : { opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3 text-sm shadow-sm"
                  >
                    <span>{row}</span>
                    <span className="text-emerald-500">●</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
