import { redirect } from "next/navigation";
import { shouldRedirectToOnboarding } from "@/lib/onboarding/access";
import { getProfile } from "@/lib/supabase/server";
import { DashboardFocusShell } from "@/components/dashboard/dashboard-focus-shell";

export default async function DashboardFocusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  if (shouldRedirectToOnboarding(profile)) {
    redirect("/onboarding");
  }

  return (
    <DashboardFocusShell email={profile.email} fullName={profile.full_name}>
      {children}
    </DashboardFocusShell>
  );
}
