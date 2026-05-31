import { bootstrapAdminRole } from "@/lib/auth/admin-bootstrap";
import { createServiceClient } from "@/lib/supabase/admin";

export interface AuthProfileUser {
  id: string;
  email: string;
  name?: string | null;
}

export async function ensureProfileForUser(user: AuthProfileUser) {
  const supabase = createServiceClient();

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email,
    full_name: user.name ?? "",
  });

  if (profileError) {
    throw new Error(`Failed to create profile: ${profileError.message}`);
  }

  const { error: subscriptionError } = await supabase.from("subscriptions").upsert({
    user_id: user.id,
    plan: "free",
    status: "active",
  });

  if (subscriptionError) {
    throw new Error(`Failed to create subscription: ${subscriptionError.message}`);
  }

  await bootstrapAdminRole(user.id, user.email);
}

export async function onAfterSignUp(user: AuthProfileUser) {
  await ensureProfileForUser(user);
}
