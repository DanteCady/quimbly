"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { saveOnboardingGoal } from "@/lib/actions/onboarding";
import { ONBOARDING_GOALS } from "@/lib/onboarding/config";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatbotGoal } from "@/types/database";

interface StepGoalProps {
  selected?: ChatbotGoal;
  companyName: string;
}

export function StepGoal({ selected, companyName }: StepGoalProps) {
  const [pending, startTransition] = useTransition();
  const [goal, setGoal] = useState<ChatbotGoal | undefined>(selected);
  const [error, setError] = useState<string | null>(null);

  function handleContinue() {
    if (!goal) {
      setError("Choose what your chatbot should focus on first.");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await saveOnboardingGoal(goal);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        What should{" "}
        <span className="font-medium text-foreground">{companyName || "your business"}</span>
        &apos;s assistant prioritize?
      </p>
      <div className="grid gap-3">
        {ONBOARDING_GOALS.map((option) => {
          const active = goal === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setGoal(option.id)}
              className={cn(
                "rounded-xl border p-4 text-left transition hover:border-q-purple/40 hover:bg-muted/30",
                active && "gradient-border border-transparent bg-primary/5 ring-1 ring-q-purple/20"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{option.label}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{option.description}</p>
                </div>
                {active && <Check className="h-5 w-5 shrink-0 text-q-purple" aria-hidden />}
              </div>
            </button>
          );
        })}
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button
        type="button"
        className="btn-brand h-11 w-full"
        disabled={pending}
        onClick={handleContinue}
      >
        {pending ? "Saving…" : "Continue"}
      </Button>
    </div>
  );
}
