"use client";

import { useTransition } from "react";
import { Sparkles } from "lucide-react";
import { finishOnboarding } from "@/lib/actions/onboarding";
import { PLANS } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import type { PlanId } from "@/types/database";

interface StepWelcomeProps {
  companyName: string;
  planId: PlanId;
}

export function StepWelcome({ companyName, planId }: StepWelcomeProps) {
  const [pending, startTransition] = useTransition();
  const plan = PLANS[planId] ?? PLANS.starter;

  function handleLaunch() {
    startTransition(async () => {
      await finishOnboarding();
    });
  }

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-q-cyan to-q-magenta text-white shadow-lg shadow-q-purple/20">
        <Sparkles className="h-7 w-7" aria-hidden />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium text-q-purple">{plan.name} plan unlocked</p>
        <h2 className="font-display text-xl font-semibold">
          {companyName ? `${companyName} is ready to launch` : "You're ready to launch"}
        </h2>
        <p className="text-sm text-muted-foreground">
          Next up: create your first chatbot, add knowledge, and embed it on your site.
        </p>
      </div>
      <Button
        type="button"
        className="btn-brand h-11 w-full"
        disabled={pending}
        onClick={handleLaunch}
      >
        {pending ? "Opening builder…" : "Create my first chatbot"}
      </Button>
    </div>
  );
}
