import { createServiceClient } from "@/lib/supabase/admin";
import { getAuthUser } from "@/lib/auth/session";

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
    .single();

  return data;
}
