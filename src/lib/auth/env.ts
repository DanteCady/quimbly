function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getBetterAuthSecret(): string {
  return required("BETTER_AUTH_SECRET", process.env.BETTER_AUTH_SECRET);
}

export function getBetterAuthUrl(): string {
  return (
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000"
  );
}

export function getDatabaseUrl(): string {
  return required(
    "DATABASE_URL",
    process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL
  );
}

export function getGoogleOAuthConfig():
  | { clientId: string; clientSecret: string }
  | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function isGoogleOAuthConfigured(): boolean {
  return getGoogleOAuthConfig() !== null;
}
