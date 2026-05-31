"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/marketing/ui/brand-logo";
import { SignOutButton } from "@/components/dashboard/sign-out-button";
import { OnboardingProgress } from "@/components/onboarding/onboarding-progress";
import { brand } from "@/lib/brand";
import { STEP_META, type OnboardingStepId } from "@/lib/onboarding/config";
import { cn } from "@/lib/utils";

interface OnboardingShellProps {
  step: OnboardingStepId;
  onBack?: () => void;
  wide?: boolean;
  children: ReactNode;
}

export function OnboardingShell({
  step,
  onBack,
  wide = false,
  children,
}: OnboardingShellProps) {
  const meta = STEP_META[step];

  return (
    <div className="hero-mesh relative flex min-h-screen flex-col">
      <div className="absolute left-4 top-4 md:left-6 md:top-6">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back
          </button>
        ) : (
          <Link
            href={brand.homeHref}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Home
          </Link>
        )}
      </div>
      <div className="absolute right-4 top-4 md:right-6 md:top-6">
        <SignOutButton variant="ghost" />
      </div>

      <div
        className={cn(
          "mx-auto flex w-full flex-1 flex-col justify-center px-4 py-16 sm:px-6",
          wide ? "max-w-5xl" : "max-w-lg"
        )}
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size="auth" stacked href={brand.homeHref} className="mb-4" />
          <OnboardingProgress step={step} className="mb-6 w-full max-w-md" />
          <h1 className="display-heading text-2xl sm:text-3xl">{meta.title}</h1>
          <p className="body-lg mt-2 max-w-xl text-muted-foreground">{meta.subtitle}</p>
        </div>

        <div className="glass-card w-full p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
