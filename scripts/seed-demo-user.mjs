/**
 * Seeds or refreshes the local demo Better Auth user without deleting chatbots.
 *
 * Usage:
 *   npm run seed:demo                         # ensure demo user exists
 *   npm run seed:demo -- --completed          # onboarding complete, keep existing bots
 *   npm run seed:demo -- --completed --sample-bot  # also add Northline sample if none exist
 *
 * Requires .env.local with DATABASE_URL (or SUPABASE_DB_URL) and Supabase service key for profile data.
 */

import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { hashPassword } from "better-auth/crypto";
import pg from "pg";

const { Pool } = pg;

const DEMO_EMAIL = process.env.DEMO_USER_EMAIL ?? "demo@quimbly.dev";
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD ?? "DemoQuimbly123!";
const COMPLETED = process.argv.includes("--completed");
const SAMPLE_BOT = process.argv.includes("--sample-bot");

function requireEnv(name, value) {
  if (!value) {
    console.error(`Missing ${name}. Set it in .env.local`);
    process.exit(1);
  }
  return value;
}

async function ensureSampleBot(supabase, userId) {
  const { count, error: countError } = await supabase
    .from("chatbots")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (countError) {
    console.error("Failed to check chatbots:", countError.message);
    process.exit(1);
  }

  if ((count ?? 0) > 0) {
    console.log("Skipped sample bot — demo account already has chatbot(s).");
    return;
  }

  const { data: chatbot, error: botError } = await supabase
    .from("chatbots")
    .insert({
      user_id: userId,
      name: "Website Assistant",
      business_name: "Northline HVAC",
      website_url: "https://northline.example.com",
      business_description: "HVAC installation and service for residential customers.",
      goal: "support",
      welcome_message: "Hi! Ask about hours, service area, or pricing.",
      lead_capture_enabled: true,
      pre_chat_gate_enabled: true,
      status: "draft",
    })
    .select("id")
    .single();

  if (botError || !chatbot) {
    console.error("Failed to create sample chatbot:", botError?.message);
    process.exit(1);
  }

  await supabase.from("chatbot_faq_items").insert([
    {
      chatbot_id: chatbot.id,
      user_id: userId,
      question: "What are your business hours?",
      answer: "We're open Monday–Friday, 9am–6pm.",
    },
    {
      chatbot_id: chatbot.id,
      user_id: userId,
      question: "Do you service the north side?",
      answer: "Yes—we cover all of North County.",
    },
  ]);

  console.log("Added sample bot: Website Assistant (Northline HVAC)");
}

async function ensureAuthUser(pool, email, password, fullName) {
  const now = new Date();
  const existing = await pool.query(`SELECT id FROM "user" WHERE email = $1`, [
    email,
  ]);

  const hashedPassword = await hashPassword(password);
  let userId;

  if (existing.rows[0]) {
    userId = existing.rows[0].id;
    await pool.query(
      `UPDATE "user"
       SET name = $1, "emailVerified" = true, "updatedAt" = $2
       WHERE id = $3`,
      [fullName, now, userId]
    );
    await pool.query(
      `UPDATE account
       SET password = $1, "updatedAt" = $2
       WHERE "userId" = $3 AND "providerId" = 'credential'`,
      [hashedPassword, now, userId]
    );
    console.log(`Updated existing demo auth user ${email}`);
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
    console.log(`Created demo auth user ${email}`);
  }

  return userId;
}

async function ensureProfileAndSubscription(supabase, userId, email, fullName) {
  await supabase.from("profiles").upsert({
    id: userId,
    email,
    full_name: fullName,
    company_name: COMPLETED ? "Northline HVAC" : null,
    plan: "agency",
    onboarding_completed: COMPLETED,
    platform_tour_completed: COMPLETED,
    updated_at: new Date().toISOString(),
  });

  await supabase.from("subscriptions").upsert({
    user_id: userId,
    plan: "agency",
    status: "active",
  });
}

async function main() {
  const databaseUrl = requireEnv(
    "DATABASE_URL or SUPABASE_DB_URL",
    process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL
  );
  const url = requireEnv(
    "NEXT_PUBLIC_SUPABASE_URL",
    process.env.NEXT_PUBLIC_SUPABASE_URL
  );
  const key = requireEnv(
    "SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY",
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: schemaError } = await supabase.from("profiles").select("id").limit(1);
  if (schemaError?.message?.includes("Could not find the table")) {
    console.error(
      "\nDatabase schema is not applied yet.\n\n" +
        "Run: npm run db:migrate\n\n" +
        "Then re-run: npm run seed:demo\n"
    );
    process.exit(1);
  }

  const pool = new Pool({ connectionString: databaseUrl });

  try {
    const fullName = COMPLETED ? "Demo User" : "";
    const userId = await ensureAuthUser(
      pool,
      DEMO_EMAIL,
      DEMO_PASSWORD,
      fullName
    );
    await ensureProfileAndSubscription(supabase, userId, DEMO_EMAIL, fullName);

    if (COMPLETED && SAMPLE_BOT) {
      await ensureSampleBot(supabase, userId);
    }

    console.log("\n✓ Demo user ready\n");
    console.log(`  Email:      ${DEMO_EMAIL}`);
    console.log(`  Password:   ${DEMO_PASSWORD}`);
    console.log(`  Access:     Unlimited (all features, no usage caps)`);
    console.log(`  Onboarding: ${COMPLETED ? "completed" : "pending"}`);
    if (COMPLETED && !SAMPLE_BOT) {
      console.log("  Sample bot: not added (use --sample-bot only on a fresh account)");
    }
    console.log(
      `\n  Login: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login\n`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
