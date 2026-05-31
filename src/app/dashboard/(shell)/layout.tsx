import { redirect } from "next/navigation";
import { getProfile } from "@/lib/supabase/server";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { PlatformTour } from "@/components/dashboard/platform-tour";

export default async function DashboardShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  if (!profile.onboarding_completed) {
    redirect("/dashboard/onboarding");
  }

  const plan = resolvePlan(planContextFromProfile(profile));

  return (
    <>
      <PlatformTour
        active={!profile.platform_tour_completed}
        planName={plan.name}
        leadCapture={plan.leadCapture}
      />
      <DashboardShell
        plan={profile.plan}
        email={profile.email}
        fullName={profile.full_name}
      >
        {children}
      </DashboardShell>
    </>
  );
}
