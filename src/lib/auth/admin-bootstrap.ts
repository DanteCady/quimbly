import { getAdminEmails } from "@/lib/admin";
import { createServiceClient } from "@/lib/supabase/admin";

export async function bootstrapAdminRole(userId: string, email: string) {
  const admins = getAdminEmails();
  if (admins.length === 0 || !admins.includes(email.toLowerCase())) {
    return;
  }

  const supabase = createServiceClient();
  await supabase.from("user").update({ role: "admin" }).eq("id", userId);
}
