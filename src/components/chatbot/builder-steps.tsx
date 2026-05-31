"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const BUILDER_STEPS = [
  { id: 1, label: "Basics", href: "step=1" },
  { id: 2, label: "Knowledge", href: "step=2" },
  { id: 3, label: "Appearance", href: "step=3" },
  { id: 4, label: "Behavior", href: "step=4" },
  { id: 5, label: "Publish", href: "step=5" },
] as const;

interface BuilderStepsProps {
  chatbotId: string;
  currentStep: number;
}

export function BuilderSteps({ chatbotId, currentStep }: BuilderStepsProps) {
  const base = `/dashboard/chatbots/${chatbotId}/builder`;

  return (
    <nav aria-label="Builder progress" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 lg:gap-3">
        {BUILDER_STEPS.map((step, idx) => {
          const isComplete = step.id < currentStep;
          const isCurrent = step.id === currentStep;

          return (
            <li key={step.id} className="flex items-center gap-2">
              <Link
                href={`${base}?step=${step.id}`}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  isCurrent && "bg-primary text-primary-foreground",
                  isComplete && !isCurrent && "bg-primary/10 text-primary",
                  !isCurrent && !isComplete && "text-muted-foreground hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs",
                    isCurrent && "bg-primary-foreground/20",
                    isComplete && !isCurrent && "bg-primary/20"
                  )}
                >
                  {isComplete ? <Check className="h-3.5 w-3.5" /> : step.id}
                </span>
                <span className="hidden sm:inline">{step.label}</span>
              </Link>
              {idx < BUILDER_STEPS.length - 1 && (
                <div
                  className={cn(
                    "hidden h-px w-6 sm:block",
                    step.id < currentStep ? "bg-primary" : "bg-border"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
