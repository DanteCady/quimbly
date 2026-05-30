import { getProfile } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/dashboard/settings-form";

export default async function SettingsPage() {
  const profile = await getProfile();
  if (!profile) return null;

  return (
    <SettingsForm
      email={profile.email}
      fullName={profile.full_name}
      companyName={profile.company_name}
    />
  );
}
