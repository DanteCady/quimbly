# Quimbly — Agent playbook

Quimbly is an AI chatbot SaaS: train bots on website content, FAQs, and manual knowledge; embed via script tag; capture leads; reuse templates for clients. This file is the **single source of truth** for product scope, specialized agent roles, and orchestration. Pair it with `.cursor/rules/*.mdc` for scoped enforcement.

## Master principles

- **Positioning**: *Launch an AI chatbot for your business in minutes.* Train on your knowledge, embed anywhere, capture leads, scale with templates and client workspaces.
- **Never say MVP** in UI, marketing, README, or code comments.
- **Stack**: Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui, Supabase, OpenAI, Stripe, Docker.
- **Architecture**: `src/app/` routes, `src/components/`, `src/services/`, `src/lib/`; **~300 lines max per file**—split components and steps.
- **Deploy**: Docker standalone build; GitHub Actions; Supabase RLS on all user data.

## Folder structure

```text
src/
  app/
    (marketing)/       # Public site — ui-ux agent
    (auth)/            # Login, signup
    dashboard/         # App shell — dashboard-ux agent
      onboarding/
      (shell)/         # Sidebar layout: chatbots, leads, billing, etc.
    api/               # REST routes (not UI agents)
  components/
    marketing/         # Landing sections, motion, brand
    dashboard/         # Shell, stats, empty states
    onboarding/        # Signup funnel, paywall, activation wizard — onboarding agent
    chatbot/           # Builder steps, preview
    ui/                # shadcn primitives
  lib/                 # auth, plans, marketing-copy, supabase clients
    auth/              # Better Auth — auth-integration agent
    telemetry/         # Product analytics & event schemas — telemetry agent
  services/            # OpenAI, Stripe, usage
public/
  quimbly-logo.png     # Brand mark (transparent)
  widget/quimbly.js    # Embed script
supabase/migrations/   # Schema + RLS
.cursor/
  agents/              # Subagent definitions
  rules/               # Scoped Cursor rules
  skills/              # Agent skills (e.g. better-auth-integration, saas-telemetry)
```

## Specialized agents

Invoke via subagent (e.g. `/ui-ux`, `/dashboard-ux`) or `@.cursor/agents/<name>.md`.

### 1. UI/UX (`ui-ux`)

- **File**: [`.cursor/agents/ui-ux.md`](.cursor/agents/ui-ux.md)
- **Rule**: [`.cursor/rules/quimbly-marketing-ui.mdc`](.cursor/rules/quimbly-marketing-ui.mdc) → `src/app/(marketing)/`, `src/components/marketing/`
- **Mission**: Marketing landing, brand gradient (cyan → purple → magenta), Framer Motion, story-driven sections, `BrandLogo`, `marketing-copy.ts`.
- **Does not own**: API, Supabase, Stripe logic, widget JS.
- **Use when**: Hero redesign, pricing page polish, motion, emotional copy layout, public site SEO sections.

### 2. Dashboard UX (`dashboard-ux`)

- **File**: [`.cursor/agents/dashboard-ux.md`](.cursor/agents/dashboard-ux.md)
- **Rule**: [`.cursor/rules/quimbly-dashboard-ui.mdc`](.cursor/rules/quimbly-dashboard-ui.mdc) → `src/app/dashboard/`, `src/components/dashboard/`, `src/components/chatbot/`
- **Mission**: App shell, sidebar/header, onboarding, 5-step builder, conversations/leads/templates UI, billing/settings, empty states, shadcn consistency.
- **Does not own**: API routes, services, RLS, OpenAI/Stripe implementation.
- **Use when**: Builder UX, dashboard home, table layouts, plan-gated nav, in-app empty states.

### 3. Auth Integration (`auth-integration`)

- **File**: [`.cursor/agents/auth-integration.md`](.cursor/agents/auth-integration.md)
- **Rule**: [`.cursor/rules/quimbly-auth.mdc`](.cursor/rules/quimbly-auth.mdc) → `src/lib/auth/**`, auth API routes, middleware, `(auth)/`
- **Skill**: [`.cursor/skills/better-auth-integration/SKILL.md`](.cursor/skills/better-auth-integration/SKILL.md)
- **Mission**: Migrate Supabase Auth → Better Auth; install Email OTP, Magic Link, 2FA, Passkey, Admin, Organization, API Key, Google OAuth, Last Login Method, Multi Session, Stripe plugin.
- **Does not own**: Auth page visual polish (dashboard-ux), chatbot/widget logic.
- **Use when**: Auth migration, plugin setup, session/middleware, admin/org/API-key billing integration.

### 4. SaaS Onboarding (`onboarding`)

- **File**: [`.cursor/agents/onboarding.md`](.cursor/agents/onboarding.md)
- **Rule**: [`.cursor/rules/quimbly-onboarding.mdc`](.cursor/rules/quimbly-onboarding.mdc) → `(auth)/signup`, `dashboard/onboarding`, `src/components/onboarding/**`
- **Mission**: Emotionally engaging signup/activation funnel with a **paywall before full access**—engagement steps, plan picker, Stripe checkout handoff, activation gates.
- **Does not own**: Better Auth wiring (auth-integration), marketing landing (ui-ux), post-activation dashboard shell (dashboard-ux), Stripe webhook implementation.
- **Use when**: Signup funnel redesign, paywall placement, multi-step onboarding wizard, subscription-required gates, activation copy and progress UX.

### 5. Telemetry & Observability (`telemetry`)

- **File**: [`.cursor/agents/telemetry.md`](.cursor/agents/telemetry.md)
- **Rule**: [`.cursor/rules/quimbly-telemetry.mdc`](.cursor/rules/quimbly-telemetry.mdc) → `src/lib/telemetry/**`, Sentry configs, `usage.ts`, widget metrics hooks
- **Skill**: [`.cursor/skills/saas-telemetry/SKILL.md`](.cursor/skills/saas-telemetry/SKILL.md)
- **Mission**: Product analytics (funnels, activation), observability (Sentry, OTel), usage metering (`usage_events`), privacy-safe event schemas, and operator metrics.
- **Does not own**: Analytics dashboard UI polish (dashboard-ux), Stripe billing logic, auth sessions (consumes identity only).
- **Use when**: Event instrumentation, error monitoring hardening, funnel tracking, widget telemetry, admin usage metrics, PII-safe analytics design.

## Orchestration

| Task type | Agent |
| --- | --- |
| Landing page, marketing motion, brand color | **ui-ux** |
| Dashboard, builder, billing UI | **dashboard-ux** |
| Auth migration, Better Auth plugins, sessions | **auth-integration** |
| Signup funnel, paywall, activation onboarding | **onboarding** |
| Product analytics, Sentry, usage instrumentation | **telemetry** |
| API, webhooks, database (non-auth) | Main agent / backend |
| Both marketing + dashboard brand pass | **ui-ux** first (tokens), then **dashboard-ux** (apply in shell) |
| Auth backend + login UI | **auth-integration** first, then **dashboard-ux** for `(auth)/` polish |
| Paywall + checkout + auth gates | **onboarding** (UX/funnel) + **auth-integration** (Stripe/session) |
| Funnel events + error monitoring | **telemetry** (instrumentation) + **dashboard-ux** (metrics UI) |

When agents overlap (e.g. sidebar logo), **ui-ux** defines `BrandLogo` and tokens; **dashboard-ux** consumes them in `sidebar.tsx`.

## Product guardrails

- Chatbots answer from configured knowledge only; honest fallback + lead capture UX.
- Plan limits from `src/lib/plans.ts`—Starter, Pro, Creator, Agency.
- Widget embed is a public script tag; domain allowlist configured in builder.
- Do not commit `.env.local`; secrets stay server-side.

## Quick commands

```bash
npm run dev          # Local app
npm run build        # Production build check
npm run typecheck    # TypeScript
```

See [README.md](README.md) for Supabase, OpenAI, and Stripe setup.
