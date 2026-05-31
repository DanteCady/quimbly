# Better Auth plugins — Quimbly reference

Quick reference for each required plugin. Official docs: https://www.better-auth.com/docs/plugins

---

## Email OTP

**Import**: `emailOTP` from `better-auth/plugins`  
**Client**: `emailOTPClient` from `better-auth/client/plugins`

**Configure**: `sendVerificationOTP({ email, otp, type })` — wire to Resend.

**Usage**: `authClient.signIn.emailOtp({ email })` → verify with `authClient.emailOtp.verifyEmail({ email, otp })`.

**Quimbly**: Offer on login/signup alongside password and magic link. Show last-used method when available.

---

## Magic Link

**Import**: `magicLink` from `better-auth/plugins`  
**Client**: `magicLinkClient` from `better-auth/client/plugins`

**Configure**: `sendMagicLink({ email, url, token })` — send `url` via Resend.

**Usage**: `authClient.signIn.magicLink({ email, callbackURL: "/dashboard" })`.

**Quimbly**: Primary passwordless path for small-business owners. Default `expiresIn`: 300s.

---

## Two-Factor Authentication (2FA)

**Import**: `twoFactor` from `better-auth/plugins`  
**Client**: `twoFactorClient` from `better-auth/client/plugins`

**Configure**:
- `allowPasswordless: true` — users who signed up via Google/passkey/magic link can enable 2FA
- `otpOptions.sendOTP` — email OTP for second factor

**Usage**:
- Enable: `authClient.twoFactor.enable({ password })` or passwordless when allowed
- Sign-in redirect: handle `twoFactorRedirect` in client; call `authClient.twoFactor.verifyTotp` or `verifyOtp`

**Quimbly**: Optional in `/dashboard/settings` security section. Do not block magic link/Google by default unless product requires it.

---

## Passkey

**Import**: `passkey` from `better-auth/plugins`  
**Client**: `passkeyClient` from `better-auth/client/plugins`

**Configure**: `registration.requireSession: true` for add-from-settings; `false` only for passkey-first onboarding.

**Usage**:
- Add: `authClient.passkey.addPasskey()`
- Sign in: `authClient.signIn.passkey()`

**Quimbly**: Settings → Security. Requires HTTPS in production (localhost OK for dev).

---

## Admin

**Import**: `admin` from `better-auth/plugins`  
**Client**: `adminClient` from `better-auth/client/plugins`

**Purpose**: Platform-level user management — list users, ban, impersonate, set roles.

**Quimbly mapping**:
- **Quimbly owner** = users in `ADMIN_EMAILS` bootstrapped to `admin` role
- Replace/augment `isAdminEmail()` for `/admin` routes
- Use admin plugin for user ops; keep `/admin` dashboard for product metrics

**Bootstrap** (on sign-up or migration):

```typescript
import { getAdminEmails } from "@/lib/admin";

export async function bootstrapAdminRole(userId: string, email: string) {
  if (!getAdminEmails().includes(email.toLowerCase())) return;
  await auth.api.setRole({ body: { userId, role: "admin" } });
}
```

---

## Organization

**Import**: `organization` from `better-auth/plugins`  
**Client**: `organizationClient` from `better-auth/client/plugins`

**Purpose**: Multi-tenant orgs, members, invitations, roles (owner/admin/member).

**Quimbly mapping**:
- **Agency plan** → org per agency; members = team + client access
- Maps to existing `client_workspaces` concept — migrate or sync, don't duplicate blindly
- `sendInvitationEmail` required for invites
- Gate `allowUserToCreateOrganization` by Creator/Agency plan

**Key calls**:
- `authClient.organization.create({ name, slug })`
- `authClient.organization.inviteMember({ email, role })`
- `authClient.organization.setActive({ organizationId })`

---

## API Key

**Import**: `apiKey` from `better-auth/plugins`  
**Client**: `apiKeyClient` from `better-auth/client/plugins`

**Purpose**: Generate/revoke API keys for programmatic access.

**Quimbly mapping**:
- Dashboard settings → API keys
- Authenticate public/partner API routes via `Authorization: Bearer <key>` or plugin header
- Rate-limit widget/chat APIs separately (`WIDGET_RATE_LIMIT_PER_MINUTE`)

**Usage**: `authClient.apiKey.create({ name, expiresIn })`

---

## Google sign-in (OAuth)

**Not the SSO plugin.** Use core config:

```typescript
socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  },
},
```

**Client**: built into `createAuthClient` — `authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })`.

**Google Cloud Console**: OAuth 2.0 Client → authorized redirect URI:  
`{BETTER_AUTH_URL}/api/auth/callback/google`

**Note**: `@better-auth/sso` is for enterprise SAML/OIDC IdPs (Okta, Azure AD). Only add if Quimbly needs customer-configured SSO — not for "Sign in with Google."

---

## Last Login Method

**Import**: `lastLoginMethod` from `better-auth/plugins`  
**Client**: `lastLoginMethodClient` from `better-auth/client/plugins`

**Configure**: `storeInDatabase: true` for persistent UX across devices.

**Usage**: Client reads cookie or user field to highlight "Continue with Google" / "Email me a link" etc.

**Quimbly**: Login page shows preferred method first; reduces friction for returning users.

---

## Multi Session

**Import**: `multiSession` from `better-auth/plugins`  
**Client**: `multiSessionClient` from `better-auth/client/plugins`

**Configure**: `maximumSessions: 5` (default).

**Usage**:
- `authClient.multiSession.listDeviceSessions()`
- `authClient.multiSession.setActive({ sessionToken })`

**Quimbly**: Useful for agency owners switching between personal and client org accounts in one browser.

---

## Stripe

**Import**: `stripe` from `@better-auth/stripe`  
**Client**: `stripeClient` from `@better-auth/stripe/client`

**Configure**:
- Reuse `getStripe()` from `src/services/stripe.ts`
- Map `STRIPE_PRICE_*` to plan names matching `src/lib/plans.ts`
- `createCustomerOnSignUp: true`
- Webhook secret: `STRIPE_WEBHOOK_SECRET`

**Migration note**: Quimbly has custom checkout in `src/services/stripe.ts` and webhook handlers. Either:
1. **Replace** with plugin subscription flows and deprecate custom checkout, or
2. **Bridge** — keep custom checkout short-term; sync customer id into Better Auth user metadata

Prefer (1) long-term for one billing source of truth.

**Quimbly plans**: free, starter, pro, creator, agency — plugin handles paid tiers; free stays app-managed.

---

## Plugin ↔ client matrix

| Server plugin | Client plugin | Required |
| --- | --- | --- |
| `magicLink()` | `magicLinkClient()` | Yes |
| `emailOTP()` | `emailOTPClient()` | Yes |
| `twoFactor()` | `twoFactorClient()` | Yes |
| `passkey()` | `passkeyClient()` | Yes |
| `admin()` | `adminClient()` | Yes |
| `organization()` | `organizationClient()` | Yes |
| `apiKey()` | `apiKeyClient()` | Yes |
| `lastLoginMethod()` | `lastLoginMethodClient()` | Yes |
| `multiSession()` | `multiSessionClient()` | Yes |
| `stripe()` | `stripeClient()` | Yes |
| `socialProviders.google` | (core client) | Yes |

Missing any client plugin = broken frontend calls for that feature.

---

## Packages summary

```bash
pnpm add better-auth @better-auth/stripe
pnpm add -D @better-auth/cli
# Optional enterprise SSO only:
# pnpm add @better-auth/sso
```
