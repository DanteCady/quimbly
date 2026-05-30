import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { getProfile } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  return (
    <>
      {children}
      <Toaster position="top-right" richColors />
    </>
  );
}
