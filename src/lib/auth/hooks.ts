import { bootstrapAdminRole } from "@/lib/auth/admin-bootstrap";
import { createServiceClient } from "@/lib/supabase/admin";

interface NewAuthUser {
  id: string;
  email: string;
  name?: string | null;
}

export async function onAfterSignUp(user: NewAuthUser) {
  const supabase = createServiceClient();

  await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email,
    full_name: user.name ?? "",
  });

  await supabase.from("subscriptions").upsert({
    user_id: user.id,
    plan: "free",
    status: "active",
  });

  await bootstrapAdminRole(user.id, user.email);
}
