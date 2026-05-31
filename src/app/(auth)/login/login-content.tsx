"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AuthAltSignIn } from "@/components/auth/auth-alt-sign-in";
import { AuthForm } from "@/components/auth/auth-form";
import { authClient } from "@/lib/auth-client";
import { loginSchema } from "@/lib/validations";

interface LoginContentProps {
  googleEnabled: boolean;
}

export default function LoginContent({ googleEnabled }: LoginContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/onboarding";
  const callbackError = searchParams.get("error");

  async function handleLogin(values: Record<string, string>) {
    const parsed = loginSchema.safeParse(values);
    if (!parsed.success) {
      throw new Error("Please enter a valid email and password.");
    }

    const { error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
      callbackURL: redirectTo,
    });

    if (error) {
      throw new Error(error.message ?? "Sign in failed.");
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <>
      {callbackError && (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Authentication failed. Please try again.
        </div>
      )}
      <AuthForm
        title="Welcome back"
        description="Sign in to manage your chatbots"
        fields={[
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
            placeholder: "••••••••",
            autoComplete: "current-password",
          },
        ]}
        submitLabel="Sign in with password"
        loadingLabel="Signing in…"
        onSubmit={handleLogin}
        alternateLink={{
          text: "Don't have an account?",
          href: "/signup",
          label: "Sign up",
        }}
        footer={
          <AuthAltSignIn
            redirectTo={redirectTo}
            googleEnabled={googleEnabled}
            mode="sign-in"
          />
        }
      />
    </>
  );
}
