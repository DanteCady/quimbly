/**
 * Seeds or refreshes the local demo auth user without deleting chatbots.
 *
 * Usage:
 *   npm run seed:demo                         # ensure demo user exists
 *   npm run seed:demo -- --completed          # onboarding complete, keep existing bots
 *   npm run seed:demo -- --completed --sample-bot  # also add Northline sample if none exist
 *
 * Requires .env.local with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or service role).
 */

import { createClient } from "@supabase/supabase-js";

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

  console.log("Added sample chatbot: Website Assistant (Northline HVAC)");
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
        "Run: npm run db:migrate\n\n" +
        "Then re-run: npm run seed:demo\n"
    );
    process.exit(1);
  }

  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  const existing = existingUsers?.users.find((u) => u.email === DEMO_EMAIL);

  let userId;

  if (existing) {
    userId = existing.id;
    const { error: updateError } = await supabase.auth.admin.updateUserById(userId, {
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: {
        full_name: COMPLETED ? "Demo User" : existing.user_metadata?.full_name ?? "",
      },
    });
    if (updateError) {
      console.error("Failed to update demo user:", updateError.message);
      process.exit(1);
    }
    console.log(`Updated existing demo user ${DEMO_EMAIL} (chatbots preserved)`);
  } else {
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

    userId = created.user.id;
    console.log(`Created demo user ${DEMO_EMAIL}`);
  }

  const profileUpdate = {
    plan: "agency",
    onboarding_completed: COMPLETED,
    updated_at: new Date().toISOString(),
  };

  if (COMPLETED) {
    profileUpdate.full_name = "Demo User";
    profileUpdate.company_name = "Northline HVAC";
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

  await supabase
    .from("subscriptions")
    .update({ plan: "agency", status: "active" })
    .eq("user_id", userId);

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
  console.log(`\n  Login: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
