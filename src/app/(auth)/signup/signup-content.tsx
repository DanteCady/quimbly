"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AuthAltSignIn } from "@/components/auth/auth-alt-sign-in";
import { AuthForm } from "@/components/auth/auth-form";
import { authClient } from "@/lib/auth-client";
import { signupSchema } from "@/lib/validations";

interface SignupContentProps {
  googleEnabled: boolean;
}

export default function SignupContent({ googleEnabled }: SignupContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");
  const interval = searchParams.get("interval");
  const onboardingParams = new URLSearchParams();
  if (plan) onboardingParams.set("plan", plan);
  if (interval === "yearly") onboardingParams.set("interval", "yearly");
  const onboardingQuery = onboardingParams.toString();
  const redirectTo =
    searchParams.get("redirect") ??
    (onboardingQuery ? `/onboarding?${onboardingQuery}` : "/onboarding");
  const loginHref = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login";

  async function handleSignup(values: Record<string, string>) {
    const parsed = signupSchema.safeParse({
      email: values.email,
      password: values.password,
      fullName: values.fullName,
    });

    if (!parsed.success) {
      throw new Error("Please check your details and try again.");
    }

    const { error } = await authClient.signUp.email({
      email: parsed.data.email,
      password: parsed.data.password,
      name: parsed.data.fullName,
      callbackURL: redirectTo,
    });

    if (error) {
      throw new Error(error.message ?? "Sign up failed.");
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <AuthForm
      title="Create your account"
      description="Start your launch — we'll personalize everything in the next few steps"
      fields={[
        {
          name: "fullName",
          label: "Full name",
          type: "text",
          placeholder: "Jane Smith",
          autoComplete: "name",
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          placeholder: "you@company.com",
          autoComplete: "email",
        },
        {
          name: "password",
          label: "Password",
          type: "password",
          placeholder: "At least 8 characters",
          autoComplete: "new-password",
        },
      ]}
      submitLabel="Create account with password"
      loadingLabel="Creating account…"
      onSubmit={handleSignup}
      alternateLink={{
        text: "Already have an account?",
        href: loginHref,
        label: "Sign in",
      }}
      footer={
        <AuthAltSignIn
          redirectTo={redirectTo}
          googleEnabled={googleEnabled}
          mode="sign-up"
        />
      }
    />
  );
}
