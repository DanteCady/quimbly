# Quimbly

Launch an AI chatbot for your business in minutes. Train it on your website, FAQs, and docs. Embed it anywhere. Capture leads. Reuse templates across client accounts.

Built for businesses that need answers, leads, and support without enterprise bloat.

## Tech stack

- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Supabase (Auth, Postgres, RLS, Storage)
- **AI:** OpenAI API
- **Billing:** Stripe subscriptions
- **Deploy:** Docker, AWS Lightsail, GitHub Actions

## Local setup

### Prerequisites

- Node.js 20+
- pnpm 9+
- Supabase project
- OpenAI API key
- Stripe account (for billing)

### Install

```bash
pnpm install
cp .env.example .env.local
# Fill in .env.local with your keys
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See `.env.example` for the full list. Required for core functionality:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_APP_URL` | App URL (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key |
| `OPENAI_API_KEY` | OpenAI API key |
| `OPENAI_MODEL` | Model name (default: `gpt-4o-mini`) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_PRICE_*` | Stripe Price IDs for each plan |

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration in `supabase/migrations/001_initial_schema.sql` via the SQL editor
3. Enable Email auth in Authentication → Providers
4. Copy project URL and keys to `.env.local`

Or apply the migration from the CLI (add `SUPABASE_DB_URL` from Database → Connection string → URI):

```bash
npm run db:migrate
```

### Demo user (local testing)

After the schema is applied:

```bash
# Fresh user — onboarding not completed (tests /dashboard/onboarding)
npm run seed:demo

# Onboarded user with a sample draft chatbot (unlimited platform access)
npm run seed:demo:completed
```

The demo account (`demo@quimbly.dev` by default) gets **unlimited access** to all features — lead capture, website import, templates, client workspaces, and no message or chatbot caps — for local testing.

Default credentials (override with `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` in `.env.local`):

| Field | Value |
|-------|-------|
| Email | `demo@quimbly.dev` |
| Password | `DemoQuimbly123!` |

Sign in at [http://localhost:3000/login](http://localhost:3000/login).

### Agency user (local testing)

After the schema is applied:

```bash
npm run seed:agency
```

Creates `agency@quimbly.dev` with the Agency plan, three sample client workspaces (linked chatbots, usage, leads, and conversations), and onboarding completed.

Default credentials (override with `AGENCY_USER_EMAIL` / `AGENCY_USER_PASSWORD` in `.env.local`):

| Field | Value |
|-------|-------|
| Email | `agency@quimbly.dev` |
| Password | `AgencyQuimbly123!` |

Use this account to test the agency dashboard, client list, and client detail flows at `/dashboard` and `/dashboard/clients`.

### RLS notes

All user-owned tables have Row Level Security enabled. Users can only access their own chatbots, leads, conversations, and templates. Public widget routes use the service role server-side and never expose keys to the browser.

## OpenAI setup

1. Create an API key at [platform.openai.com](https://platform.openai.com)
2. Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL=gpt-4o-mini`

Chatbots answer only from configured knowledge. Fallback responses trigger lead capture when enabled.

## Stripe setup

1. Create Products and Prices for Starter ($19), Pro ($49), Creator ($99), Agency ($199)
2. Set `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO`, etc.
3. Add webhook endpoint: `https://YOUR_DOMAIN/api/stripe/webhook`
4. Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

## Embed script

```html
<script src="https://YOUR_DOMAIN.com/widget/quimbly.js" data-chatbot-id="CHATBOT_ID"></script>
```

Paste before `</body>` on any website. The widget loads config from `/api/widget/config/[id]` and sends messages to `/api/widget/chat`.

## Bot templates

Creator and Agency plans can:

1. Create reusable bot templates with base prompts and FAQs
2. Set visibility: Private or Shareable
3. Deploy templates into client workspaces from one dashboard

Clients customize business name, branding, and local FAQs without editing the creator's core template.

## Docker

```bash
docker compose up --build
```

Production image uses Next.js standalone output. Pass env vars via `.env.local` or compose environment.

## GitHub Actions

`.github/workflows/deploy.yml` runs lint, typecheck, and build on push/PR. On `main`, deploys to AWS Lightsail when secrets are configured:

- `LIGHTSAIL_HOST`
- `LIGHTSAIL_USER`
- `LIGHTSAIL_SSH_KEY`
- `APP_DIR`

## AWS Lightsail deployment

1. Create a Linux instance (Node 20+ or Docker)
2. Install Docker and clone the repo to `/var/www/quimbly`
3. Configure `.env.local` with production values
4. Run `docker compose up -d --build`
5. Put Nginx in front on port 80/443 proxying to `:3000`
6. Set GitHub secrets for automated deploys

## Scripts

```bash
pnpm dev          # Development server
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # ESLint
pnpm typecheck    # TypeScript check
```

## Admin dashboard

Set `ADMIN_EMAILS=you@company.com` and visit `/admin` while signed in with that email.

## License

Proprietary — All rights reserved.
