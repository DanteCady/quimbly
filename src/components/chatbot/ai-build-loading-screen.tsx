"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AI_BUILD_STEP_MS, AI_BUILD_STEPS } from "@/lib/ai-build-steps";
import { brand } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface AiBuildLoadingScreenProps {
  websiteUrl?: string;
  onCancel: () => void;
}

export function AiBuildLoadingScreen({
  websiteUrl,
  onCancel,
}: AiBuildLoadingScreenProps) {
  const reduceMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIndex((current) => (current + 1) % AI_BUILD_STEPS.length);
    }, AI_BUILD_STEP_MS);

    return () => window.clearInterval(timer);
  }, []);

  const step = AI_BUILD_STEPS[stepIndex];
  const progress = ((stepIndex + 1) / AI_BUILD_STEPS.length) * 100;

  return (
    <div className="mx-auto flex min-h-[420px] max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <div className="relative mb-8">
        {!reduceMotion && (
          <>
            <motion.span
              className="absolute inset-0 -m-12 rounded-full bg-primary/20 blur-2xl"
              animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              className="absolute inset-0 -m-6 rounded-full border border-primary/20"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            />
          </>
        )}
        <div className="relative flex h-40 w-40 items-center justify-center">
          <Image
            src={brand.markSrc}
            alt=""
            width={160}
            height={160}
            className="h-40 w-40 object-contain"
            priority
          />
        </div>
      </div>

      <p className="text-sm font-medium text-primary">AI setup in progress</p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">
        Building your chatbot
      </h2>
      {websiteUrl && (
        <p className="mt-2 max-w-sm truncate text-sm text-muted-foreground">
          {websiteUrl}
        </p>
      )}

      <div className="mt-8 h-14 w-full max-w-sm">
        <AnimatePresence mode="wait">
          <motion.p
            key={stepIndex}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="text-base text-foreground"
          >
            <span className="mr-2" aria-hidden>
              {step.emoji}
            </span>
            {step.text}
          </motion.p>
        </AnimatePresence>
      </div>

      <Progress value={progress} className="mt-6 h-1.5 w-full max-w-sm" />

      <p className="mt-6 max-w-xs text-xs leading-relaxed text-muted-foreground">
        This usually takes under a minute. We only use public facts from your
        site — nothing is invented.
      </p>

      <Button
        type="button"
        variant="ghost"
        className="mt-6 text-muted-foreground"
        onClick={onCancel}
      >
        Cancel setup
      </Button>
    </div>
  );
}
