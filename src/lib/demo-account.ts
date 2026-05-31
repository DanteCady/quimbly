export const DEMO_USER_EMAIL =
  process.env.DEMO_USER_EMAIL ?? "demo@quimbly.dev";

export function isDemoEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  if (process.env.NODE_ENV === "production") return false;
  return email.toLowerCase() === DEMO_USER_EMAIL.toLowerCase();
}
