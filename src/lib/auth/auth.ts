import { betterAuth } from "better-auth";
import {
  getBetterAuthSecret,
  getBetterAuthUrl,
  getGoogleOAuthConfig,
} from "@/lib/auth/env";
import { getAuthDbPool } from "@/lib/auth/db";
import { onAfterSignUp } from "@/lib/auth/hooks";
import { buildAuthPlugins } from "@/lib/auth/plugins";

const google = getGoogleOAuthConfig();

export const auth = betterAuth({
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Quimbly",
  baseURL: getBetterAuthUrl(),
  secret: getBetterAuthSecret(),
  trustedOrigins: [getBetterAuthUrl()],
  database: getAuthDbPool(),
  advanced: {
    database: {
      // Use a function (not "uuid") so IDs are generated in JS. The string "uuid"
      // mode skips JS generation on Postgres and our session.id text column has no default.
      generateId: () => crypto.randomUUID(),
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  ...(google
    ? {
        socialProviders: {
          google: {
            clientId: google.clientId,
            clientSecret: google.clientSecret,
          },
        },
      }
    : {}),
  plugins: buildAuthPlugins(),
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await onAfterSignUp({
            id: user.id,
            email: user.email,
            name: user.name,
          });
        },
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
