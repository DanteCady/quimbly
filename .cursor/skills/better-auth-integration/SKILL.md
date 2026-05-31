---
name: better-auth-integration
description: Installs and configures Better Auth for Quimbly with Email OTP, Magic Link, 2FA, Passkey, Admin, Organization, API Key, Google OAuth, Last Login Method, Multi Session, and Stripe. Use when migrating from Supabase Auth, adding auth plugins, or wiring login/session/billing integration.
---

# Better Auth integration (Quimbly)

## When to use

- Migrating Quimbly from Supabase Auth to Better Auth
- Installing or configuring any listed auth plugin
- Updating middleware, sessions, admin gates, org/agency auth, or Stripe ↔ auth

For per-plugin options and endpoints, see [plugins-reference.md](plugins-reference.md).

---

## 1. Install packages

```bash
pnpm add better-auth @better-auth/stripe
```

Optional (enterprise SSO only — **not** for Google consumer login):

```bash
pnpm add @better-auth/sso
```

Dev CLI for schema:

```bash
pnpm add -D @better-auth/cli
```

---

## 2. Environment variables

Add to `.env.example` (never commit real values):

```bash
# Better Auth
BETTER_AUTH_SECRET=          # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
DATABASE_URL=                # Same Postgres as Supabase (SUPABASE_DB_URL)

# Google OAuth (consumer sign-in)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Existing — reuse for email + Stripe
RESEND_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRICE_STARTER=
STRIPE_PRICE_PRO=
STRIPE_PRICE_CREATOR=
STRIPE_PRICE_AGENCY=
ADMIN_EMAILS=
```

---

## 3. File layout

```text
src/lib/auth/
  auth.ts              # betterAuth({ ... }) — server config
  auth-client.ts       # createAuthClient — or src/lib/auth-client.ts
  email.ts             # Resend: magic link, OTP, 2FA, invites
  hooks.ts             # afterSignUp → profiles + subscriptions
  admin-bootstrap.ts   # ADMIN_EMAILS → admin role
  stripe-plans.ts      # Map PLANS to @better-auth/stripe
src/app/api/auth/[...all]/route.ts
src/middleware.ts      # Better Auth session (replace Supabase)
```

---

## 4. Server config skeleton

Create `src/lib/auth/auth.ts` (~split into hooks/email if longer):

```typescript
import { betterAuth } from "better-auth";
import { stripe } from "@better-auth/stripe";
import {
  admin,
  apiKey,
  emailOTP,
  lastLoginMethod,
  magicLink,
  multiSession,
  organization,
  passkey,
  twoFactor,
} from "better-auth/plugins";
import { getStripe } from "@/services/stripe";
import { sendAuthEmail } from "@/lib/auth/email";
import { onAfterSignUp } from "@/lib/auth/hooks";
import { bootstrapAdminRole } from "@/lib/auth/admin-bootstrap";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: {
    provider: "pg",
    url: process.env.DATABASE_URL!,
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        await sendAuthEmail({ to: email, subject: "Sign in to Quimbly", link: url });
      },
    }),
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        await sendAuthEmail({
          to: email,
          subject: `Your Quimbly ${type} code`,
          body: `Your code: ${otp}`,
        });
      },
    }),
    twoFactor({
      allowPasswordless: true,
      otpOptions: {
        sendOTP: async ({ user, otp }) => {
          await sendAuthEmail({
            to: user.email,
            subject: "Your Quimbly verification code",
            body: `Your code: ${otp}`,
          });
        },
      },
    }),
    passkey(),
    admin(),
    organization({
      allowUserToCreateOrganization: async ({ user }) => {
        // Gate by plan in hooks or query profiles/subscriptions
        return true;
      },
      sendInvitationEmail: async (data) => {
        const url = `${process.env.BETTER_AUTH_URL}/accept-invitation/${data.id}`;
        await sendAuthEmail({
          to: data.email,
          subject: `Join ${data.organization.name} on Quimbly`,
          link: url,
        });
      },
    }),
    apiKey(),
    lastLoginMethod({ storeInDatabase: true }),
    multiSession({ maximumSessions: 5 }),
    stripe({
      stripeClient: getStripe(),
      stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
      createCustomerOnSignUp: true,
      subscription: {
        enabled: true,
        plans: [
          { name: "starter", priceId: process.env.STRIPE_PRICE_STARTER! },
          { name: "pro", priceId: process.env.STRIPE_PRICE_PRO! },
          { name: "creator", priceId: process.env.STRIPE_PRICE_CREATOR! },
          { name: "agency", priceId: process.env.STRIPE_PRICE_AGENCY! },
        ],
      },
    }),
  ],
  databaseHooks: {
    user: {
      create: {
        after: onAfterSignUp,
      },
    },
  },
});

// Call bootstrapAdminRole in onAfterSignUp or session hook for ADMIN_EMAILS
export type Session = typeof auth.$Infer.Session;
```

---

## 5. API route (Next.js App Router)

`src/app/api/auth/[...all]/route.ts`:

```typescript
import { auth } from "@/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
```

---

## 6. Client config

`src/lib/auth-client.ts`:

```typescript
import { createAuthClient } from "better-auth/react";
import {
  adminClient,
  apiKeyClient,
  emailOTPClient,
  lastLoginMethodClient,
  magicLinkClient,
  multiSessionClient,
  organizationClient,
  passkeyClient,
  twoFactorClient,
} from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [
    magicLinkClient(),
    emailOTPClient(),
    twoFactorClient(),
    passkeyClient(),
    adminClient(),
    organizationClient(),
    apiKeyClient(),
    lastLoginMethodClient(),
    multiSessionClient(),
    stripeClient(),
  ],
});
```

---

## 7. Schema migration

```bash
npx @better-auth/cli migrate --config src/lib/auth/auth.ts
```

Or generate SQL and add as `supabase/migrations/00X_better_auth.sql`.

**Critical**: Better Auth creates its own tables. Keep existing `profiles`, `subscriptions`, `chatbots` tables; link via `user.id`.

---

## 8. Replace Supabase session helpers

| Before (Supabase) | After (Better Auth) |
| --- | --- |
| `supabase.auth.getUser()` | `auth.api.getSession({ headers: await headers() })` |
| `createClient()` for auth | `authClient` on client; `auth.api.*` on server |
| `updateSession` middleware | Better Auth cookie session check |
| `requireAuth()` in api-utils | Session from `auth.api.getSession` |

`getProfile()` pattern: get session user id → query `profiles` by id (unchanged query, new session source).

---

## 9. Sign-up hook (preserve existing behavior)

Replace `handle_new_user` trigger logic in `src/lib/auth/hooks.ts`:

```typescript
export async function onAfterSignUp(user: { id: string; email: string; name?: string }) {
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
```

---

## 10. Middleware

Replace `src/lib/supabase/middleware.ts` usage with Better Auth session validation. Protect `/dashboard`, `/admin`, redirect authed users away from `/login` and `/signup`.

---

## 11. Verification checklist

```text
- [ ] Email/password sign-up and sign-in
- [ ] Magic link sign-in
- [ ] Email OTP sign-in
- [ ] Google OAuth sign-in
- [ ] 2FA enable + sign-in challenge
- [ ] Passkey register + sign-in
- [ ] Last login method persisted (DB + cookie)
- [ ] Multi-session: list devices, switch active session
- [ ] Organization: create, invite, accept (agency flow)
- [ ] API key: create, revoke, authenticate API request
- [ ] Admin: ADMIN_EMAILS user can access admin plugin + /admin
- [ ] Stripe: checkout via plugin, webhook updates plan
- [ ] profiles + subscriptions created on sign-up
- [ ] npm run typecheck && npm run build pass
```

---

## 12. Migration safety

1. **Dual-run window**: Optional short period with feature flag; default to clean cutover.
2. **User IDs**: Import existing Supabase users into Better Auth with same UUIDs if migrating production data.
3. **RLS**: Plan before cutover — `auth.uid()` stops working when Supabase Auth JWT is removed.
4. **Stripe**: Avoid double webhooks; disable old route or merge handlers.

---

## Additional resources

- [plugins-reference.md](plugins-reference.md) — per-plugin config and Quimbly notes
