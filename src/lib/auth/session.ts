import { headers } from "next/headers";
import { auth, type AuthSession } from "@/lib/auth/auth";

export async function getServerSession(): Promise<AuthSession | null> {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function getAuthUser() {
  const session = await getServerSession();
  return session?.user ?? null;
}
