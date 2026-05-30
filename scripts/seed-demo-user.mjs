/**
 * Seeds demo auth users for local testing.
 *
 * Usage:
 *   npm run seed:demo
 *   npm run seed:demo -- --completed   # onboarding already done + sample chatbot
 *
 * Requires .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or service role).
 */

import { createClient } from "@supabase/supabase-js";

const DEMO_EMAIL = process.env.DEMO_USER_EMAIL ?? "demo@quimbly.dev";
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD ?? "DemoQuimbly123!";
const COMPLETED = process.argv.includes("--completed");

function requireEnv(name, value) {
  if (!value) {
    console.error(`Missing ${name}. Set it in .env.local`);
    process.exit(1);
  }
  return value;
}

async function main() {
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
        "Option A — run migration SQL in Supabase SQL Editor:\n" +
        "  https://supabase.com/dashboard/project/_/sql/new\n" +
        "  Paste contents of supabase/migrations/001_initial_schema.sql\n\n" +
        "Option B — add SUPABASE_DB_URL to .env.local, then run:\n" +
        "  npm run db:migrate\n\n" +
        "Then re-run: npm run seed:demo\n"
    );
    process.exit(1);
  }

  // Remove existing demo user so the script is idempotent
  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  const existing = existingUsers?.users.find((u) => u.email === DEMO_EMAIL);
  if (existing) {
    const { error: deleteError } = await supabase.auth.admin.deleteUser(existing.id);
    if (deleteError) {
      console.error("Failed to remove existing demo user:", deleteError.message);
      process.exit(1);
    }
    console.log(`Removed existing user ${DEMO_EMAIL}`);
  }

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: COMPLETED ? "Demo User" : "" },
  });

  if (createError || !created.user) {
    console.error("Failed to create demo user:", createError?.message ?? "unknown error");
    process.exit(1);
  }

  const userId = created.user.id;

  // handle_new_user trigger creates profile + subscription; update profile for demo state
  const profileUpdate = {
    onboarding_completed: COMPLETED,
    updated_at: new Date().toISOString(),
  };

  if (COMPLETED) {
    profileUpdate.full_name = "Demo User";
    profileUpdate.company_name = "Northline HVAC";
    profileUpdate.plan = "pro";
    profileUpdate.platform_tour_completed = true;
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update(profileUpdate)
    .eq("id", userId);

  if (profileError) {
    console.error("Failed to update profile:", profileError.message);
    process.exit(1);
  }

  if (COMPLETED) {
    await supabase.from("subscriptions").update({ plan: "pro", status: "active" }).eq("user_id", userId);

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
  }

  console.log("\n✓ Demo user ready\n");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log(`  Plan:     ${COMPLETED ? "pro" : "starter"}`);
  console.log(`  Onboarding: ${COMPLETED ? "completed (dashboard ready)" : "pending (will hit /dashboard/onboarding)"}`);
  console.log(`\n  Login: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
