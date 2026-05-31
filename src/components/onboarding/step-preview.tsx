"use client";

import { useTransition } from "react";
import { advanceFromPreview } from "@/lib/actions/onboarding";
import { WidgetPreviewMock } from "@/components/onboarding/widget-preview-mock";
import { Button } from "@/components/ui/button";
import type { ChatbotGoal } from "@/types/database";

interface StepPreviewProps {
  companyName: string;
  goal?: ChatbotGoal;
  websiteUrl?: string;
}

export function StepPreview({ companyName, goal, websiteUrl }: StepPreviewProps) {
  const [pending, startTransition] = useTransition();

  function handleContinue() {
    startTransition(async () => {
      await advanceFromPreview();
    });
  }

  return (
    <div className="space-y-5">
      <WidgetPreviewMock
        companyName={companyName}
        goal={goal}
        websiteUrl={websiteUrl}
      />
      <p className="text-center text-sm text-muted-foreground">
        This is a sample conversation. After you choose a plan, you&apos;ll train
        your bot on real FAQs, pages, and docs.
      </p>
      <Button
        type="button"
        className="btn-brand h-11 w-full"
        disabled={pending}
        onClick={handleContinue}
      >
        {pending ? "Loading plans…" : "Choose my plan"}
      </Button>
    </div>
  );
}
