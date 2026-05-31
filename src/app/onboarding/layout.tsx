import { redirect } from "next/navigation";
import { getProfile } from "@/lib/supabase/server";
import { shouldRedirectToOnboarding } from "@/lib/onboarding/access";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!shouldRedirectToOnboarding(profile)) redirect("/dashboard");

  return children;
}
