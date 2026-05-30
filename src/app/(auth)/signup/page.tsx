"use client";

import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { createClient } from "@/lib/supabase/client";
import { signupSchema } from "@/lib/validations";

export default function SignupPage() {
  const router = useRouter();

  async function handleSignup(values: Record<string, string>) {
    const parsed = signupSchema.safeParse({
      email: values.email,
      password: values.password,
      fullName: values.fullName,
    });

    if (!parsed.success) {
      throw new Error("Please check your details and try again.");
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthForm
      title="Create your account"
      description="Start building AI chatbots in minutes"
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
      submitLabel="Create account"
      loadingLabel="Creating account…"
      onSubmit={handleSignup}
      alternateLink={{
        text: "Already have an account?",
        href: "/login",
        label: "Sign in",
      }}
    />
  );
}
