import { ensureProfileForUser } from "@/lib/auth/hooks";
import { getAuthUser } from "@/lib/auth/session";
import { createServiceClient } from "@/lib/supabase/admin";

/** Server-side Supabase client (service role). Auth is enforced in app code via Better Auth. */
export async function createClient() {
  return createServiceClient();
}

export async function getSession() {
  return getAuthUser();
}

export async function getProfile() {
  const user = await getAuthUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (data) return data;

  await ensureProfileForUser({
    id: user.id,
    email: user.email,
    name: user.name,
  });

  const { data: created } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return created;
}
