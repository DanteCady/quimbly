"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { storyJourney, storySectionCopy } from "@/lib/marketing-copy";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/marketing/ui/motion-reveal";

function ChatPreview({ stepIndex }: { stepIndex: number }) {
  const step = storyJourney[stepIndex];
  const reduce = useReducedMotion();

  return (
    <div className="gradient-border rounded-2xl p-5 shadow-xl shadow-q-purple/10">
      <div className="mb-4 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="text-xs font-semibold uppercase tracking-wider text-q-muted">
          Live on your site
        </span>
      </div>
      <motion.div
        key={step.id}
        className="space-y-2.5 rounded-xl bg-q-surface/80 p-4"
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {step.chat.map((msg, i) => (
          <motion.div
            key={`${step.id}-${i}`}
            initial={reduce ? false : { opacity: 0, x: msg.role === "user" ? 12 : -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.12, duration: 0.35 }}
            className={cn(
              "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm",
              msg.role === "user" &&
                "ml-auto rounded-br-md bg-gradient-to-r from-q-cyan to-q-purple text-white",
              msg.role === "bot" &&
                "rounded-bl-md bg-card text-q-ink ring-1 ring-q-purple/15",
              msg.role === "system" &&
                "mx-auto max-w-full rounded-lg bg-transparent text-center text-xs font-medium uppercase tracking-wide text-q-muted"
            )}
          >
            {msg.text}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export function StorySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const lineScale = useTransform(scrollYProgress, [0.1, 0.85], [0, 1]);

  return (
    <section
      id="story"
      ref={containerRef}
      className="relative overflow-hidden border-b border-border bg-background section-py"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 50% 40% at 0% 50%, rgba(0,200,245,0.08), transparent), radial-gradient(ellipse 40% 50% at 100% 60%, rgba(124,92,255,0.1), transparent)",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <p className="section-eyebrow">{storySectionCopy.eyebrow}</p>
          <h2 className="section-heading mt-2 max-w-3xl">
            {storySectionCopy.headline}{" "}
            <span className="gradient-text">{storySectionCopy.headlineAccent}</span>
          </h2>
          <p className="section-intro">{storySectionCopy.intro}</p>
        </Reveal>

        <div className="section-inset grid gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="relative space-y-4">
            {!reduce && (
              <motion.div
                className="absolute left-[19px] top-4 hidden h-[calc(100%-2rem)] w-px origin-top bg-q-purple/20 lg:block"
                style={{ scaleY: lineScale }}
              />
            )}

            {storyJourney.map((step, index) => (
              <StoryBeat
                key={step.id}
                step={step}
                index={index}
                isActive={activeStep === index}
                onActive={() => setActiveStep(index)}
              />
            ))}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <ChatPreview stepIndex={activeStep} />
          </div>
        </div>
      </div>
    </section>
  );
}

function StoryBeat({
  step,
  isActive,
  onActive,
}: {
  step: (typeof storyJourney)[number];
  index: number;
  isActive: boolean;
  onActive: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <motion.article
      ref={ref}
      onViewportEnter={onActive}
      viewport={{ margin: "-40% 0px -40% 0px", amount: 0.3 }}
      className={cn(
        "relative rounded-2xl border p-5 transition-all duration-500 md:p-6",
        isActive
          ? "border-q-purple/30 bg-gradient-to-br from-card to-q-surface shadow-lg shadow-q-purple/10"
          : "border-transparent bg-transparent opacity-60"
      )}
    >
      <div className="flex gap-4">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold",
            isActive
              ? "bg-gradient-to-br from-q-cyan to-q-purple text-white"
              : "bg-q-surface-2 text-q-muted"
          )}
        >
          {step.chapter}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-q-purple">
            {step.label}
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-q-ink md:text-2xl">
            {step.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-q-muted md:text-base">
            {step.body}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
