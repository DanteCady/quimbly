"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  ONBOARDING_STEPS,
  stepIndex,
  type OnboardingStepId,
} from "@/lib/onboarding/config";

interface OnboardingProgressProps {
  step: OnboardingStepId;
  className?: string;
}

export function OnboardingProgress({ step, className }: OnboardingProgressProps) {
  const reduce = useReducedMotion();
  const current = stepIndex(step);
  const progress = ((current + 1) / ONBOARDING_STEPS.length) * 100;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span>
          Step {current + 1} of {ONBOARDING_STEPS.length}
        </span>
        <span className="gradient-text">{Math.round(progress)}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        {reduce ? (
          <div
            className="h-full rounded-full bg-gradient-to-r from-q-cyan via-q-purple to-q-magenta"
            style={{ width: `${progress}%` }}
          />
        ) : (
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-q-cyan via-q-purple to-q-magenta"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </div>
    </div>
  );
}
