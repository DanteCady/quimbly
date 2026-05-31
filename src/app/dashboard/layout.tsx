import { redirect } from "next/navigation";
import { shouldRedirectToOnboarding } from "@/lib/onboarding/access";
import { getProfile } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (shouldRedirectToOnboarding(profile)) redirect("/onboarding");

  return children;
}
