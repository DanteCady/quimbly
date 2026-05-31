/**
 * Seeds a normal free-tier user for Stripe checkout testing (not the demo account).
 *
 * Usage:
 *   npm run seed:free
 *   npm run seed:free -- --onboarding   # leave onboarding incomplete
 *
 * Requires .env.local with DATABASE_URL (or SUPABASE_DB_URL) and Supabase service key.
 */

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "better-auth/crypto";
import pg from "pg";

const { Pool } = pg;

const FREE_EMAIL = process.env.FREE_USER_EMAIL ?? "free@quimbly.dev";
const FREE_PASSWORD = process.env.FREE_USER_PASSWORD ?? "FreeQuimbly123!";
const ONBOARDING_PENDING = process.argv.includes("--onboarding");

function requireEnv(name, value) {
  if (!value) {
    console.error(`Missing ${name}. Set it in .env.local`);
    process.exit(1);
  }
  return value;
}

async function ensureAuthUser(pool, email, password, fullName) {
  const now = new Date();
  const existing = await pool.query(`SELECT id FROM "user" WHERE email = $1`, [email]);
  const hashedPassword = await hashPassword(password);
  let userId;

  if (existing.rows[0]) {
    userId = existing.rows[0].id;
    await pool.query(
      `UPDATE "user" SET name = $1, "emailVerified" = true, "updatedAt" = $2 WHERE id = $3`,
      [fullName, now, userId]
    );
    await pool.query(
      `UPDATE account SET password = $1, "updatedAt" = $2 WHERE "userId" = $3 AND "providerId" = 'credential'`,
      [hashedPassword, now, userId]
    );
    console.log(`Updated existing free auth user ${email}`);
  } else {
    userId = randomUUID();
    const accountId = randomUUID();
    await pool.query(
      `INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, true, $4, $4)`,
      [userId, fullName, email, now]
    );
    await pool.query(
      `INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
       VALUES ($1, $2, 'credential', $3, $4, $5, $5)`,
      [accountId, email, userId, hashedPassword, now]
    );
    console.log(`Created free auth user ${email}`);
  }

  return userId;
}

async function ensureProfileAndSubscription(supabase, userId, email, fullName) {
  const onboardingComplete = !ONBOARDING_PENDING;

  await supabase.from("profiles").upsert({
    id: userId,
    email,
    full_name: fullName,
    company_name: onboardingComplete ? "Acme Co" : null,
    plan: "free",
    stripe_customer_id: null,
    onboarding_completed: onboardingComplete,
    platform_tour_completed: onboardingComplete,
    updated_at: new Date().toISOString(),
  });

  const { data: existingSub } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  const subscriptionRow = {
    user_id: userId,
    plan: "free",
    status: "active",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    live_chatbot_licenses: 0,
    stripe_live_bot_item_id: null,
    updated_at: new Date().toISOString(),
  };

  if (existingSub?.id) {
    await supabase.from("subscriptions").update(subscriptionRow).eq("id", existingSub.id);
  } else {
    await supabase.from("subscriptions").insert(subscriptionRow);
  }
}

async function main() {
  const databaseUrl = requireEnv(
    "DATABASE_URL or SUPABASE_DB_URL",
    process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL
  );
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = requireEnv(
    "SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY",
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    const fullName = "Free Test User";
    const userId = await ensureAuthUser(pool, FREE_EMAIL, FREE_PASSWORD, fullName);
    await ensureProfileAndSubscription(supabase, userId, FREE_EMAIL, fullName);

    console.log("\n✓ Free user ready\n");
    console.log(`  Email:      ${FREE_EMAIL}`);
    console.log(`  Password:   ${FREE_PASSWORD}`);
    console.log(`  Plan:       Free (normal account — Stripe checkout works)`);
    console.log(`  Onboarding: ${ONBOARDING_PENDING ? "pending" : "completed"}`);
    console.log(
      `\n  Login: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login`
    );
    console.log(
      `  Billing: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard/billing\n`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
