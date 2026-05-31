"use client";

import { useTransition } from "react";
import { goBackOnboardingStep } from "@/lib/actions/onboarding";
import { OnboardingShell } from "@/components/onboarding/onboarding-shell";
import { StepCompany } from "@/components/onboarding/step-company";
import { StepGoal } from "@/components/onboarding/step-goal";
import { StepPayment } from "@/components/onboarding/step-payment";
import { StepPlan } from "@/components/onboarding/step-plan";
import { StepPreview } from "@/components/onboarding/step-preview";
import { StepWebsite } from "@/components/onboarding/step-website";
import { StepWelcome } from "@/components/onboarding/step-welcome";
import type { OnboardingStepId, OnboardingState } from "@/lib/onboarding/config";
import type { PlanId } from "@/types/database";

export interface OnboardingWizardProps {
  step: OnboardingStepId;
  state: OnboardingState;
  profile: {
    full_name: string | null;
    company_name: string | null;
    plan: PlanId;
  };
  checkoutSuccess?: boolean;
  checkoutCanceled?: boolean;
}

export function OnboardingWizard({
  step,
  state,
  profile,
  checkoutSuccess,
  checkoutCanceled,
}: OnboardingWizardProps) {
  const [, startTransition] = useTransition();
  const companyName = profile.company_name ?? "";
  const fullName = profile.full_name ?? "";
  const selectedPlan = state.selected_plan ?? profile.plan;

  function handleBack() {
    if (step === "company") return;
    startTransition(async () => {
      await goBackOnboardingStep(step);
    });
  }

  const wide = step === "plan";

  return (
    <OnboardingShell
      step={step}
      wide={wide}
      onBack={step !== "company" && step !== "welcome" ? handleBack : undefined}
    >
      {step === "company" && (
        <StepCompany fullName={fullName} companyName={companyName} />
      )}
      {step === "goal" && (
        <StepGoal selected={state.goal} companyName={companyName} />
      )}
      {step === "website" && (
        <StepWebsite websiteUrl={state.website_url ?? ""} companyName={companyName} />
      )}
      {step === "preview" && (
        <StepPreview
          companyName={companyName}
          goal={state.goal}
          websiteUrl={state.website_url}
        />
      )}
      {step === "plan" && (
        <StepPlan
          selectedPlan={state.selected_plan}
          billingInterval={state.billing_interval}
          checkoutCanceled={checkoutCanceled}
        />
      )}
      {step === "payment" && (
        <StepPayment
          selectedPlan={selectedPlan}
          checkoutPending={checkoutSuccess && step === "payment"}
        />
      )}
      {step === "welcome" && (
        <StepWelcome companyName={companyName} planId={selectedPlan} />
      )}
    </OnboardingShell>
  );
}
