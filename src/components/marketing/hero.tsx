"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { heroCopy, heroStats, heroTabs, heroTrustPills } from "@/lib/marketing-copy";
import { cn } from "@/lib/utils";
import { BrowserMockup } from "@/components/marketing/decor/browser-mockup";
import { ChatPreviewCard } from "@/components/marketing/decor/chat-preview-card";
import { Reveal } from "@/components/marketing/ui/motion-reveal";

export function Hero() {
  const [active, setActive] = useState<(typeof heroTabs)[number]["id"]>(heroTabs[0].id);
  const tab = heroTabs.find((t) => t.id === active) ?? heroTabs[0];
  const reduce = useReducedMotion();

  return (
    <section className="hero-mesh relative overflow-hidden border-b border-border px-5 pb-10 pt-6 md:px-8 md:pb-12 md:pt-8">
      <motion.div
        className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-q-purple/20 blur-3xl"
        animate={reduce ? undefined : { scale: [1, 1.08, 1], opacity: [0.4, 0.55, 0.4] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute -left-16 bottom-0 h-64 w-64 rounded-full bg-q-cyan/25 blur-3xl"
        animate={reduce ? undefined : { scale: [1, 1.12, 1], opacity: [0.35, 0.5, 0.35] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10">
          <div>
            <Reveal y={16}>
              <p className="inline-flex items-center gap-2 rounded-full border border-q-purple/15 bg-card/70 px-3 py-1 text-xs font-medium text-q-muted backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-q-purple" aria-hidden />
                {heroCopy.eyebrow}
              </p>
            </Reveal>

            <Reveal delay={0.05}>
              <h1 className="display-heading mt-4">
                {heroCopy.headline}{" "}
                <span className="gradient-text">{heroCopy.headlineAccent}</span>
              </h1>
              <p className="body-lg mt-4 max-w-xl">{heroCopy.subhead}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/signup" className="btn-brand group">
                  {heroCopy.primaryCta}
                  <ArrowRight
                    className="ml-1.5 inline h-4 w-4 transition group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
                <Link href="/demo" className="btn-outline">
                  {heroCopy.secondaryCta}
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-4 flex flex-wrap gap-2">
                {heroTrustPills.map((pill) => (
                  <span key={pill} className="pill-badge">
                    <span className="h-1 w-1 rounded-full bg-emerald-500" aria-hidden />
                    {pill}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="relative lg:pl-4">
            <BrowserMockup />
          </div>
        </div>

        <div className="mt-8 grid gap-4 border-t border-q-purple/10 pt-6 sm:grid-cols-3">
          {heroStats.map((stat) => (
            <div key={stat.label} className="text-center sm:text-left">
              <p className="font-display text-2xl font-semibold tracking-tight gradient-text md:text-3xl">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-q-muted sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <Reveal delay={0.12} className="mt-8 md:mt-10">
          <div className="flex flex-wrap gap-2 border-b border-q-purple/10 pb-4">
            {heroTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActive(t.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition",
                  active === t.id
                    ? "bg-gradient-to-r from-q-cyan to-q-purple text-white shadow-md shadow-q-purple/25"
                    : "text-q-muted hover:bg-q-surface hover:text-q-ink"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab.id}
              initial={reduce ? false : { opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: 16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="font-display text-2xl font-semibold tracking-tight text-q-ink md:text-3xl">
                {tab.headline}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-q-muted md:text-base">
                {tab.body}
              </p>
            </motion.div>
          </AnimatePresence>

          <ChatPreviewCard messages={tab.chat} />
        </div>
      </div>
    </section>
  );
}
