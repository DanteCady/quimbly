import { redirect } from "next/navigation";
import { getProfile } from "@/lib/supabase/server";
import { getPlan } from "@/lib/plans";
import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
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

  const plan = getPlan(profile.plan);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <PlatformTour
        active={!profile.platform_tour_completed}
        planName={plan.name}
        leadCapture={plan.leadCapture}
      />
      <Sidebar plan={profile.plan} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader
          email={profile.email}
          fullName={profile.full_name}
        />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
